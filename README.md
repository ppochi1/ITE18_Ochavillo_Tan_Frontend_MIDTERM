# ITE18_Ochavillo_Tan_Frontend_MIDTERM

## Deploying the demo API

The Render service is defined in `render.yaml`. Create it from the repository's
Render Blueprint; it runs the API from `primenest/db.json`. The API is intended
only for synthetic demo data: its collections support public reads and writes,
and Render's free filesystem may reset after restarts or redeploys. Password
fields are omitted from API responses, but this is not a production security
model.

After Render deploys, set `NUXT_PUBLIC_API_BASE` in Netlify to the service URL
(for example, `https://your-service.onrender.com`) and trigger a new deploy.
Local development continues to use JSON Server at `http://localhost:3001`.
