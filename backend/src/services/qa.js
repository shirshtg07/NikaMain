function toFiniteNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value.replace(/,/g, "").trim());
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

function formatNumber(value, maximumFractionDigits = 2) {
  if (!Number.isFinite(value)) {
    return "n/a";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
  }).format(value);
}

function detectNumericColumns(rows, columns) {
  return columns.filter((column) => {
    let seen = 0;
    let numeric = 0;

    for (const row of rows) {
      const value = row[column];
      if (value === null || value === undefined || value === "") {
        continue;
      }

      seen += 1;
      if (toFiniteNumber(value) !== null) {
        numeric += 1;
      }
    }

    if (seen === 0) {
      return false;
    }

    return numeric / seen >= 0.75;
  });
}

function normalizeColumns(rawColumns) {
  if (!Array.isArray(rawColumns) || rawColumns.length === 0) {
    return [];
  }

  if (typeof rawColumns[0] === "string") {
    return rawColumns.map((column) => String(column));
  }

  if (typeof rawColumns[0] === "object" && rawColumns[0] !== null) {
    return rawColumns
      .map((column) => column.name || column.key || column.id)
      .filter(Boolean)
      .map((column) => String(column));
  }

  return [];
}

function normalizeDatasetInput(input = {}) {
  const source = input.datasetData || input.context || input;
  const rows =
    (Array.isArray(source.data) && source.data) ||
    (Array.isArray(source.allRows) && source.allRows) ||
    (Array.isArray(source.sampleRows) && source.sampleRows) ||
    [];

  let columns = normalizeColumns(source.columns);
  if (columns.length === 0 && rows.length > 0) {
    columns = Object.keys(rows[0]);
  }

  const numericCols =
    (Array.isArray(source.numericCols) && source.numericCols) ||
    detectNumericColumns(rows, columns);

  const catCols =
    (Array.isArray(source.catCols) && source.catCols) ||
    columns.filter((column) => !numericCols.includes(column));

  return {
    rows,
    columns,
    numericCols,
    catCols,
  };
}

function getColumnValues(rows, column) {
  const values = [];

  for (const row of rows) {
    const value = toFiniteNumber(row[column]);
    if (value !== null) {
      values.push(value);
    }
  }

  return values;
}

function getColumnStats(rows, column) {
  const values = getColumnValues(rows, column);
  if (values.length === 0) {
    return null;
  }

  const sum = values.reduce((total, value) => total + value, 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = sum / values.length;

  return {
    count: values.length,
    min,
    max,
    sum,
    avg,
    values,
  };
}

function findColumnMention(query, columns, onlyFromList) {
  const candidates = Array.isArray(onlyFromList) ? onlyFromList : columns;
  const queryLower = query.toLowerCase();

  return candidates.find((column) => queryLower.includes(column.toLowerCase())) || null;
}

function extractThreshold(query) {
  const matches = query.match(/-?\d[\d,]*(?:\.\d+)?/g);
  if (!matches || matches.length === 0) {
    return null;
  }

  const parsed = Number(matches[0].replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function getEntityLabel(row, index) {
  if (row.name) {
    return String(row.name);
  }

  if (row.id !== undefined && row.id !== null) {
    return `id ${row.id}`;
  }

  if (row.title) {
    return String(row.title);
  }

  return `row ${index + 1}`;
}

function percentile(sortedValues, percentilePoint) {
  if (sortedValues.length === 0) {
    return null;
  }

  const index = (sortedValues.length - 1) * percentilePoint;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);

  if (lower === upper) {
    return sortedValues[lower];
  }

  const fraction = index - lower;
  return sortedValues[lower] + (sortedValues[upper] - sortedValues[lower]) * fraction;
}

function correlation(a, b) {
  if (a.length !== b.length || a.length < 2) {
    return null;
  }

  const n = a.length;
  const meanA = a.reduce((sum, value) => sum + value, 0) / n;
  const meanB = b.reduce((sum, value) => sum + value, 0) / n;

  let numerator = 0;
  let denomA = 0;
  let denomB = 0;

  for (let i = 0; i < n; i += 1) {
    const diffA = a[i] - meanA;
    const diffB = b[i] - meanB;
    numerator += diffA * diffB;
    denomA += diffA * diffA;
    denomB += diffB * diffB;
  }

  if (denomA === 0 || denomB === 0) {
    return null;
  }

  return numerator / Math.sqrt(denomA * denomB);
}

function describeCorrelation(value) {
  const abs = Math.abs(value);
  if (abs >= 0.8) {
    return "strong";
  }
  if (abs >= 0.5) {
    return "moderate";
  }
  if (abs >= 0.3) {
    return "weak";
  }
  return "very weak";
}

function answerAverage(query, dataset) {
  const column =
    findColumnMention(query, dataset.columns, dataset.numericCols) || dataset.numericCols[0];

  if (!column) {
    return "I could not find a numeric column to calculate an average for.";
  }

  const stats = getColumnStats(dataset.rows, column);
  if (!stats) {
    return `The ${column} column does not have enough numeric values to compute an average.`;
  }

  return `The average ${column} is ${formatNumber(stats.avg)} based on ${stats.count} valid records.`;
}

function answerHighest(query, dataset) {
  const column =
    findColumnMention(query, dataset.columns, dataset.numericCols) || dataset.numericCols[0];

  if (!column) {
    return "I could not find a numeric column to identify a highest value.";
  }

  let bestRow = null;
  let bestValue = -Infinity;

  dataset.rows.forEach((row) => {
    const value = toFiniteNumber(row[column]);
    if (value !== null && value > bestValue) {
      bestValue = value;
      bestRow = row;
    }
  });

  if (!bestRow) {
    return `The ${column} column does not have numeric values to evaluate.`;
  }

  const label = getEntityLabel(bestRow, 0);
  return `${label} has the highest ${column} value at ${formatNumber(bestValue)}.`;
}

function answerAboveThreshold(query, dataset) {
  const threshold = extractThreshold(query);
  const column =
    findColumnMention(query, dataset.columns, dataset.numericCols) || dataset.numericCols[0];

  if (threshold === null) {
    return "I could not find a numeric threshold in your question. Try asking with a value, like above 50000.";
  }

  if (!column) {
    return "I could not identify a numeric column for threshold filtering.";
  }

  const matches = [];
  dataset.rows.forEach((row, index) => {
    const value = toFiniteNumber(row[column]);
    if (value !== null && value > threshold) {
      matches.push({
        label: getEntityLabel(row, index),
        value,
      });
    }
  });

  if (matches.length === 0) {
    return `No rows have ${column} above ${formatNumber(threshold)}.`;
  }

  const topMatches = matches
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map((item) => `${item.label} (${formatNumber(item.value)})`)
    .join(", ");

  return `${matches.length} rows have ${column} above ${formatNumber(threshold)}. Top matches: ${topMatches}.`;
}

function answerOutliers(query, dataset) {
  const column =
    findColumnMention(query, dataset.columns, dataset.numericCols) || dataset.numericCols[0];

  if (!column) {
    return "I could not find a numeric column to detect outliers.";
  }

  const values = getColumnValues(dataset.rows, column).sort((a, b) => a - b);
  if (values.length < 4) {
    return `There are not enough numeric values in ${column} to estimate outliers robustly.`;
  }

  const q1 = percentile(values, 0.25);
  const q3 = percentile(values, 0.75);
  const iqr = q3 - q1;
  const low = q1 - 1.5 * iqr;
  const high = q3 + 1.5 * iqr;

  const outliers = [];
  dataset.rows.forEach((row, index) => {
    const value = toFiniteNumber(row[column]);
    if (value !== null && (value < low || value > high)) {
      outliers.push(`${getEntityLabel(row, index)} (${formatNumber(value)})`);
    }
  });

  if (outliers.length === 0) {
    return `No clear outliers were detected in ${column} using the IQR method.`;
  }

  return `Detected ${outliers.length} outlier(s) in ${column}: ${outliers.slice(0, 5).join(", ")}.`;
}

function answerCorrelation(dataset) {
  if (dataset.numericCols.length < 2) {
    return "At least two numeric columns are needed to compute correlation.";
  }

  const pairs = [];

  for (let i = 0; i < dataset.numericCols.length; i += 1) {
    for (let j = i + 1; j < dataset.numericCols.length; j += 1) {
      const aCol = dataset.numericCols[i];
      const bCol = dataset.numericCols[j];
      const aValues = [];
      const bValues = [];

      for (const row of dataset.rows) {
        const a = toFiniteNumber(row[aCol]);
        const b = toFiniteNumber(row[bCol]);
        if (a !== null && b !== null) {
          aValues.push(a);
          bValues.push(b);
        }
      }

      const corr = correlation(aValues, bValues);
      if (corr !== null) {
        pairs.push({ aCol, bCol, corr });
      }
    }
  }

  if (pairs.length === 0) {
    return "I could not compute valid correlations from the available numeric columns.";
  }

  pairs.sort((a, b) => Math.abs(b.corr) - Math.abs(a.corr));
  const best = pairs[0];

  return `The strongest correlation is between ${best.aCol} and ${best.bCol}: ${formatNumber(best.corr, 3)} (${describeCorrelation(best.corr)}).`;
}

function answerColumnOverview(query, dataset) {
  const column = findColumnMention(query, dataset.columns);
  if (!column) {
    return null;
  }

  if (dataset.numericCols.includes(column)) {
    const stats = getColumnStats(dataset.rows, column);
    if (!stats) {
      return `I found the ${column} column, but it has insufficient numeric values for analysis.`;
    }

    return `${column} has ${stats.count} numeric values, average ${formatNumber(stats.avg)}, minimum ${formatNumber(stats.min)}, and maximum ${formatNumber(stats.max)}.`;
  }

  const frequency = new Map();
  for (const row of dataset.rows) {
    const value = row[column];
    const key = value === undefined || value === null || value === "" ? "(missing)" : String(value);
    frequency.set(key, (frequency.get(key) || 0) + 1);
  }

  const topValues = [...frequency.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([value, count]) => `${value}: ${count}`)
    .join(", ");

  return `${column} has ${frequency.size} distinct values. Most common entries: ${topValues}.`;
}

function datasetOverview(dataset) {
  if (dataset.rows.length === 0) {
    return "I did not receive dataset rows, so I can only provide general guidance.";
  }

  const numericPreview = dataset.numericCols.length
    ? dataset.numericCols.join(", ")
    : "none detected";

  const categoryPreview = dataset.catCols.length ? dataset.catCols.join(", ") : "none detected";

  return `Dataset loaded with ${dataset.rows.length} rows and ${dataset.columns.length} columns. Numeric columns: ${numericPreview}. Categorical columns: ${categoryPreview}. Ask about averages, outliers, correlations, or threshold filters.`;
}

function buildDatasetSummary(datasetLike) {
  const dataset = normalizeDatasetInput(datasetLike);

  return {
    rows: dataset.rows.length,
    columns: dataset.columns,
    numericColumns: dataset.numericCols,
    categoricalColumns: dataset.catCols,
  };
}

function promptFrom(query, datasetLike) {
  const dataset = normalizeDatasetInput(datasetLike);
  const summary = buildDatasetSummary(datasetLike);
  const previewRows = dataset.rows.slice(0, 5);

  return [
    "You are NIKA, a practical data analysis assistant.",
    `Question: ${query}`,
    `Rows: ${summary.rows}`,
    `Columns: ${summary.columns.join(", ") || "n/a"}`,
    `Numeric Columns: ${summary.numericColumns.join(", ") || "n/a"}`,
    `Categorical Columns: ${summary.categoricalColumns.join(", ") || "n/a"}`,
    `Sample Rows: ${JSON.stringify(previewRows, null, 2)}`,
  ].join("\n");
}

async function generateGeminiAnswer(input = {}) {
  const query = String(input.query || "").trim();
  const dataset = normalizeDatasetInput(input);
  const queryLower = query.toLowerCase();

  let answer = "Please provide a question so I can analyze your dataset.";

  if (query && dataset.rows.length > 0) {
    if (queryLower.includes("average") || queryLower.includes("mean")) {
      answer = answerAverage(query, dataset);
    } else if (
      queryLower.includes("highest") ||
      queryLower.includes("maximum") ||
      queryLower.includes("largest") ||
      queryLower.includes("top")
    ) {
      answer = answerHighest(query, dataset);
    } else if (
      queryLower.includes("above") ||
      queryLower.includes("over") ||
      queryLower.includes("greater than") ||
      queryLower.includes("more than")
    ) {
      answer = answerAboveThreshold(query, dataset);
    } else if (queryLower.includes("outlier")) {
      answer = answerOutliers(query, dataset);
    } else if (queryLower.includes("correlation")) {
      answer = answerCorrelation(dataset);
    } else {
      const columnSpecificAnswer = answerColumnOverview(query, dataset);
      answer = columnSpecificAnswer || datasetOverview(dataset);
    }
  } else if (query) {
    answer =
      "I did not receive dataset rows with your request. Add datasetData.data and datasetData.columns for data-specific answers.";
  }

  return {
    answer,
    meta: {
      fallback: true,
      engine: "local-rule-based",
      rows: dataset.rows.length,
      columns: dataset.columns.length,
    },
  };
}

function generateSuggestions(payload = {}) {
  const dataset = normalizeDatasetInput(payload);
  const moduleName = String(payload.active_module || payload.activeModule || "overview");

  const suggestions = [
    `Summarize the ${dataset.rows.length || "current"} records with key trends.`,
    "Highlight data quality issues such as missing values and duplicates.",
  ];

  if (dataset.numericCols.length > 0) {
    suggestions.push(`Compute distribution statistics for ${dataset.numericCols[0]}.`);
  }

  if (dataset.numericCols.length > 1) {
    suggestions.push(`Check correlation between ${dataset.numericCols[0]} and ${dataset.numericCols[1]}.`);
  }

  if (dataset.catCols.length > 0) {
    suggestions.push(`Break down results by ${dataset.catCols[0]}.`);
  }

  return {
    active_module: moduleName,
    suggestions: suggestions.slice(0, 5),
    metadata: {
      generated_at: new Date().toISOString(),
      rows: dataset.rows.length,
      columns: dataset.columns.length,
      source: "local-rule-based",
    },
  };
}

module.exports = {
  buildDatasetSummary,
  generateGeminiAnswer,
  generateSuggestions,
  normalizeDatasetInput,
  promptFrom,
  toFiniteNumber,
};
