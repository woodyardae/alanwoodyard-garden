(function () {
var node = document.getElementById("search-index");
var input = document.getElementById("garden-search");
var out = document.getElementById("garden-search-results");
if (!node || !input || !out) return;
var payload;
try { payload = JSON.parse(node.textContent || "{}"); } catch (err) { return; }
var docs = Array.isArray(payload) ? payload : (payload.docs || []);
var prefix = document.body.getAttribute("data-site-root") || "";
input.addEventListener("input", function () {
var query = input.value.trim().toLowerCase();
out.replaceChildren();
if (!query) return;
docs.filter(function (doc) {
var title = doc.title || "";
var text = doc.text || doc.content || "";
return (title + " " + text).toLowerCase().indexOf(query) !== -1;
}).slice(0, 20).forEach(function (doc) {
var item = document.createElement("li");
var link = document.createElement("a");
var location = doc.location || "";
link.href = location ? prefix + location : (prefix || "./");
link.textContent = doc.title || "Untitled";
item.appendChild(link);
out.appendChild(item);
});
});
})();
