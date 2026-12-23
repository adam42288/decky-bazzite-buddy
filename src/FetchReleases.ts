import {callable} from "@decky/api";

const getBazziteBranch = callable<[], string>("get_bazzite_branch");

// Stable releases are the non-prerelease ones; testing and unstable releases are
// both prereleases, told apart by their tag prefix (testing-45.…, unstable-45.…).
function releaseMatchesBranch(release: any, branch: string) {
  if (branch === "stable") return !release.prerelease;
  return release.prerelease && typeof release.tag_name === "string" && release.tag_name.startsWith(`${branch}-`);
}

export async function isBazziteBranchPrerelease() {
  const branch = await getBazziteBranch();
  return branch !== "stable";
}

export async function* fetchReleases(signal?: AbortSignal) {
  const branch = await getBazziteBranch();
  let currentPage = 1;
  let done = false;

  while (!done) {
    let response: Response;
    let responseJson: any;

    try {
      response = await fetch(
        `https://api.github.com/repos/ublue-os/bazzite/releases?page=${currentPage++}&per_page=10`,
        { signal });

      if (response.ok) {
        responseJson = await response.json();
      } else {
        responseJson = [];
      }
    } catch {
      responseJson = [];
    }

    if (!Array.isArray(responseJson) || responseJson.length == 0) {
      done = true;
    } else {
      responseJson.sort((a, b) => (new Date(b.created_at)).getTime() - (new Date(a.created_at)).getTime());

      for (let release of responseJson) {
        if (release && releaseMatchesBranch(release, branch))
          yield release;
      }
    }
  }

  return undefined;
}
