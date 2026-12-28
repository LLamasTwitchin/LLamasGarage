// Personal entries live only in this browser. No names or paths ship with the site.
window.garageProjects = {
  list() {
    try {
      const entries = JSON.parse(localStorage.getItem('llamasgarage:my-projects:v1') || '[]');
      if (Array.isArray(entries)) return entries.filter(item => item &&
        typeof item.name === 'string' && typeof item.description === 'string' &&
        typeof item.id === 'string' && /^[a-z0-9-]+$/.test(item.id));
    } catch {}
    return [];
  },
  save(entries) {
    try {
      localStorage.setItem('llamasgarage:my-projects:v1', JSON.stringify(entries));
      return true;
    } catch { return false; }
  }
};
