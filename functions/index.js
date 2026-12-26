// The start address of the Belgian edition. On an address that begins with "belg" (the preview of the Belgian branch, or a subdomain
// such as belgium.inspiretalenthub.in, if there is ever one) the front page is the Curiosity Exchange, in the folder belgium/.
// Everywhere else the ordinary home page is served, untouched. Without this file nothing breaks: the edition is always at /belgium/
export const onRequest = ({ request, next }) => {
  const u = new URL(request.url);
  return u.hostname.startsWith('belg') ? Response.redirect(u.origin + '/belgium/' + u.search, 302) : next();
};
