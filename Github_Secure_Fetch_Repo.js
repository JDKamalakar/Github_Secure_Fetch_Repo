export default {
  async fetch(request, env) {
    const GITHUB_USERNAME = "JDKamalakar";
    const cacheUrl = new URL(request.url);

    // 1. Check Cloudflare Cache first (saves GitHub API credits)
    const cache = caches.default;
    let response = await cache.match(request);
    if (response) return response;

    // 2. Fetch from GitHub with your Secret Token
    const githubResponse = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
      {
        headers: {
          "User-Agent": "Cloudflare-Worker-Portfolio",
          "Authorization": `token ${env.GITHUB_TOKEN}`, // This comes from Secrets
        },
      }
    );

    const data = await githubResponse.json();

    // 3. Return the data with CORS headers (so your website can read it)
    response = new Response(JSON.stringify(data), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*", // Or your specific domain
        "Cache-Control": "s-maxage=3600",   // Cache at edge for 1 hour
      },
    });

    // Store in cache and return
    await cache.put(request, response.clone());
    return response;
  },
};
