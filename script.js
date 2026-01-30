const searchBtn = document.getElementById("searchBtn");
const usernameInput = document.getElementById("username");
const profileDiv = document.getElementById("profile");
const loadingText = document.getElementById("loading");
const errorCard = document.getElementById("error");
const errorMsg = document.querySelector(".error-message");
searchBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (username) fetchUser(username);
});

async function fetchUser(username) {
  profileDiv.innerHTML = "";
  errorCard.classList.add("hidden");
  loadingText.classList.remove("hidden");

  try {
    const res = await fetch(`https://api.github.com/users/${username}`);

    if (!res.ok) throw new Error("User Not Found");

    const user = await res.json();
    const reposRes = await fetch(user.repos_url);
    const repos = await reposRes.json();

    displayUser(user, repos);
  } catch (err) {
      errorMsg.textContent = err.message;
      errorCard.classList.remove("hidden");
  } finally {
    loadingText.classList.add("hidden");
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function displayUser(user, repos) {
  const topRepos = repos
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  profileDiv.innerHTML = `
    <div class="card">
        <div class="card-header">
        <img src="${user.avatar_url}" />
        <div>
            <h2>${user.name || user.login}</h2>
            <p>${user.bio || "No bio available"}</p>
        </div>
        </div>

        <div class="meta">
        <p>Joined on ${formatDate(user.created_at)}</p>
        <a href="${user.html_url}" target="_blank">View GitHub Profile</a>
        </div>

        <div class="repos">
        <h3>Latest Repositories</h3>
        <ul>
            ${topRepos.map(repo => `
            <li>
                <a href="${repo.html_url}" target="_blank">${repo.name}</a>
            </li>
            `).join("")}
        </ul>
        </div>
    </div>
    `;
}
