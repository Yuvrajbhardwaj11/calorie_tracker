# Meal photo logging

On Vercel, the photo and text-estimate routes use the project's server-side OIDC token for AI Gateway. Enable AI Gateway access for the team. To use OpenAI directly instead, set `OPENAI_API_KEY` on the server. `OPENAI_VISION_MODEL` optionally overrides the vision model using the selected provider's model ID. Configure spending controls for public use.

Open the tracker, expand a meal, and choose Capture or upload a meal photo. Confirm the detected foods and edit portions before logging. The selected photo is sent to the model provider. The app does not store it. The model identifies catalog foods and proposes portion sizes. The food database supplies calorie and macro values. Portion estimates from a single image are approximate. Manually add unmatched foods using Food Search.
