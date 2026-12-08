# Meal photo logging

Set OPENAI_API_KEY in the Vercel project for calorie-pro and redeploy. OPENAI_VISION_MODEL optionally selects a compatible vision-capable Chat Completions model. Use provider spending controls for this public app.

Open the tracker, expand a meal, and choose Capture or upload a meal photo. Confirm the detected foods and edit portions before logging. The selected photo is sent to the model provider. The app does not store it. The model identifies catalog foods and proposes portion sizes. The food database supplies calorie and macro values. Portion estimates from a single image are approximate. Manually add unmatched foods using Food Search.
