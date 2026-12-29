const query = new URLSearchParams(location.search);
if (query.has("poster") && !query.has("scene")) void import("./poster.ts");
else void import("./portrait.ts");
