const USERNAME = 'oliversensei';
const PROJECTS_CONTAINER = document.getElementById('projects');
const SEARCH_INPUT = document.getElementById('searchInput');
const LOADING = document.getElementById('loading');
const ERROR = document.getElementById('error');
const STATS = document.getElementById('stats');

let allRepos = [];

document.getElementById('year').textContent = new Date().getFullYear();

async function fetchRepositories() {
  try {
    LOADING.style.display = 'block';
    ERROR.style.display = 'none';

    const res = await fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=100&type=owner`);
    if (!res.ok) throw new Error('Failed to fetch repositories');

    const repos = await res.json();

    const reposWithLang = await Promise.all(
      repos.map(async repo => {
        try {
          const langRes = await fetch(repo.languages_url);
          const langs = await langRes.json();
          return {
            ...repo,
            languages: Object.keys(langs).join(', ') || '—'
          };
        } catch {
          return { ...repo, languages: '—' };
        }
      })
    );

    allRepos = reposWithLang.filter(r => !r.fork && !r.private);
    renderProjects(allRepos);

    STATS.innerHTML = `
      <span><strong>${allRepos.length}</strong> public repositories</span>
      <span>Last updated: ${new Date().toLocaleDateString()}</span>
    `;
  } catch (err) {
    console.error(err);
    ERROR.textContent = 'Sorry, could not load repositories at the moment. Please try again later.';
    ERROR.style.display = 'block';
  } finally {
    LOADING.style.display = 'none';
  }
}

function renderProjects(repos) {
  if (repos.length === 0) {
    PROJECTS_CONTAINER.innerHTML = '<p style="text-align:center;grid-column:1/-1;color:#777;padding:4rem 0;">No projects found.</p>';
    return;
  }

  const languageInfo = {
    "JavaScript": { color: "#f1e05a", icon: "fab fa-js", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
    "TypeScript": { color: "#3178c6", icon: "fab fa-js", url: "https://www.typescriptlang.org/" },
    "Python":    { color: "#3572A5", icon: "fab fa-python", url: "https://www.python.org/" },
    "Java":      { color: "#b07219", icon: "fab fa-java", url: "https://www.java.com/" },
    "HTML":      { color: "#e34c26", icon: "fab fa-html5", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
    "CSS":       { color: "#563d7c", icon: "fab fa-css3-alt", url: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
    "React":     { color: "#61DAFB", icon: "fab fa-react", url: "https://react.dev/" },
    "Vue":       { color: "#41b883", icon: "fab fa-vuejs", url: "https://vuejs.org/" },
    "Angular":   { color: "#dd1b16", icon: "fab fa-angular", url: "https://angular.dev/" },
    "Node.js":   { color: "#68a063", icon: "fab fa-node-js", url: "https://nodejs.org/" },
    "Go":        { color: "#00ADD8", icon: "fas fa-code", url: "https://go.dev/" },
    "Rust":      { color: "#dea584", icon: "fas fa-cog", url: "https://www.rust-lang.org/" },
    "C++":       { color: "#f34b7d", icon: "fas fa-code", url: "https://isocpp.org/" },
    "C#":        { color: "#68217a", icon: "fas fa-code", url: "https://dotnet.microsoft.com/en-us/languages/csharp" },
  };

  PROJECTS_CONTAINER.innerHTML = repos.map(repo => {
    const langs = repo.languages.split(', ').filter(l => l !== '—' && l.trim());
    
    const languageBadges = langs.map(lang => {
      const info = languageInfo[lang] || { 
        color: "#8f8f8f", 
        icon: "fas fa-code", 
        url: "#" 
      };
      return `
        <a href="${info.url}" target="_blank" rel="noopener noreferrer" 
           class="lang-badge" 
           style="background-color: ${info.color}20; color: ${info.color}; border: 1px solid ${info.color}40;">
          <i class="${info.icon}"></i> ${lang}
        </a>
      `;
    }).join('');

    return `
      <div class="project-card">
        <div class="project-header">
          <h3 class="project-title">
            <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">
              ${repo.name}
            </a>
          </h3>
        </div>
        <div class="project-body">
          <p class="description">${repo.description || 'No description provided.'}</p>
          
          <div class="lang-container">
            ${languageBadges || '<span style="color:#999;font-style:italic;">No languages detected</span>'}
          </div>

          <div class="meta">
            <div style="color:#555;">
              Updated: ${new Date(repo.pushed_at).toLocaleDateString()}
            </div>
            <div style="color:#555;">
              ${repo.stargazers_count > 0 ? `★ ${repo.stargazers_count}` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

SEARCH_INPUT.addEventListener('input', (e) => {
  const term = e.target.value.toLowerCase().trim();
  
  const filtered = allRepos.filter(repo =>
    repo.name.toLowerCase().includes(term) ||
    (repo.description && repo.description.toLowerCase().includes(term))
  );

  renderProjects(filtered);
});

fetchRepositories();