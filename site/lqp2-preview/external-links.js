// Keep external destinations separate from the current LQP2 page.
(() => {
  const siteRoot = new URL('./', document.currentScript.src);
  function updateLink(link) {
    if (!link.matches('a[href]') || link.hasAttribute('data-demo')) return;
    let destination;
    try { destination = new URL(link.getAttribute('href'), document.baseURI); }
    catch { return; }
    if (!['http:', 'https:'].includes(destination.protocol)) return;
    const external = destination.origin !== siteRoot.origin || !destination.pathname.startsWith(siteRoot.pathname);
    if (external) {
      link.target = '_blank';
      link.relList.add('noopener', 'noreferrer');
      link.dataset.externalTab = 'true';
    } else if (link.dataset.externalTab) {
      link.removeAttribute('target');
      link.relList.remove('noopener', 'noreferrer');
      delete link.dataset.externalTab;
    }
  }
  function updateTree(node) {
    if (node.nodeType !== 1) return;
    updateLink(node);
    node.querySelectorAll('a[href]').forEach(updateLink);
  }
  updateTree(document.documentElement);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') updateLink(record.target);
      else record.addedNodes.forEach(updateTree);
    }
  }).observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['href']});
})();
