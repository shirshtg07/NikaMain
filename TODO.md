# NIKA.AI Gemini Safety Filter Fix Plan

## Status: [IN PROGRESS] 

### Backend Fixes (backend/src/server/routes/qa.ts)
- [ ] **FIX1**: Add explicit `safetySettings: [{category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH"}, ...]` to ALL 4 `generateContent` calls
- [ ] **FIX2**: Replace `fullPrompt` with exact DataScienceGPT `systemContext` template using `${dataTable}\n\n${columnStats}\n\nQuestion: ${query}`
- [ ] **FIX3**: Update `REFUSAL_PHRASES` to exact task list + restructure retry with `neutralPrompt` 
- [ ] **FIX4**: Add `buildFallbackAnswer(query, rows, columns)` function before route handler

### Frontend Fixes (frontend/src/components/AIInsights.tsx)  
- [ ] **FIX5**: Add `sanitizeInsightQuestion(text, insightType, col1, col2?, values?)` utility function
- [ ] **FIX6**: Add `FRONTEND_REFUSALS` detection in `sendMessage` after AI response + helpful tip overlay
- [ ] Wrap ALL `setInput(prefill)` calls with `sanitizeInsightQuestion(...)`

### Verification 
- [ ] Test 4 verification questions work without refusals
- [ ] Confirm no TypeScript errors
- [ ] Check console for process.env.NODE_ENV !== 'production' logs only

**Next step:** Edit backend/src/server/routes/qa.ts with all 4 backend fixes in one edit_file operation
