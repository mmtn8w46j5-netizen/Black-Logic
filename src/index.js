export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/works") {
      if (request.method === "GET") {
        const data = await env.WORKS.get("works", "json");
        return Response.json(data || []);
      }

      const pass = request.headers.get("x-password");
      if (pass !== env.ADMIN_PASSWORD) {
        return new Response("Unauthorized", { status: 401 });
      }

      if (request.method === "POST") {
        const work = await request.json();
        const works = (await env.WORKS.get("works", "json")) || [];
        work.id = Date.now();
        works.unshift(work);
        await env.WORKS.put("works", JSON.stringify(works));
        return Response.json(works);
      }

      if (request.method === "DELETE") {
        const { id } = await request.json();
        let works = (await env.WORKS.get("works", "json")) || [];
        works = works.filter(w => w.id !== id);
        await env.WORKS.put("works", JSON.stringify(works));
        return Response.json(works);
      }
    }

    return env.ASSETS.fetch(request);
  }
};
