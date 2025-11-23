import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Database, Github, Loader2, Star, GitFork, ExternalLink } from "lucide-react";
import { Link } from "wouter";

export default function GitHubInfo() {
  const { user, isAuthenticated, logout } = useAuth();

  const { data: githubUser, isLoading: userLoading } = trpc.github.getUserInfo.useQuery();
  const { data: repos, isLoading: reposLoading } = trpc.github.getRepos.useQuery();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <Database className="h-6 w-6 text-purple-400" />
                <span className="text-xl font-bold text-white">{APP_TITLE}</span>
              </div>
            </Link>
            {isAuthenticated && (
              <Link href="/dashboard">
                <Button variant="ghost" className="text-white hover:bg-purple-900/50">
                  Dashboard
                </Button>
              </Link>
            )}
            <Link href="/github">
              <Button variant="ghost" className="text-white hover:bg-purple-900/50">
                <Github className="mr-2 h-4 w-4" />
                GitHub
              </Button>
            </Link>
          </div>
          {isAuthenticated && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-purple-200">{user?.name || user?.email}</span>
              <Button variant="outline" size="sm" onClick={() => logout()} className="border-purple-400 text-white hover:bg-purple-900/50">
                Sign Out
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-white">GitHub Integration Demo</h1>
          <p className="text-purple-200">
            This page demonstrates the GitHub CLI integration capabilities. The data below is fetched
            directly from GitHub using the authenticated GitHub CLI.
          </p>
        </div>

        {/* GitHub User Info */}
        <Card className="mb-8 border-purple-500/20 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Github className="h-5 w-5" />
              GitHub User Information
            </CardTitle>
            <CardDescription className="text-purple-200">
              Fetched using: <code className="rounded bg-slate-800 px-1 py-0.5">gh api user</code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {userLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
              </div>
            ) : githubUser ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {githubUser.avatar_url && (
                    <img
                      src={githubUser.avatar_url}
                      alt={githubUser.login}
                      className="h-20 w-20 rounded-full border-2 border-purple-400"
                    />
                  )}
                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {githubUser.name || githubUser.login}
                    </h3>
                    <p className="text-purple-200">@{githubUser.login}</p>
                    {githubUser.bio && <p className="mt-2 text-sm text-purple-200">{githubUser.bio}</p>}
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-purple-500/20 bg-slate-800/50 p-3">
                    <div className="text-2xl font-bold text-white">{githubUser.public_repos}</div>
                    <div className="text-sm text-purple-200">Public Repos</div>
                  </div>
                  <div className="rounded-lg border border-purple-500/20 bg-slate-800/50 p-3">
                    <div className="text-2xl font-bold text-white">{githubUser.followers}</div>
                    <div className="text-sm text-purple-200">Followers</div>
                  </div>
                  <div className="rounded-lg border border-purple-500/20 bg-slate-800/50 p-3">
                    <div className="text-2xl font-bold text-white">{githubUser.following}</div>
                    <div className="text-sm text-purple-200">Following</div>
                  </div>
                  <div className="rounded-lg border border-purple-500/20 bg-slate-800/50 p-3">
                    <div className="text-2xl font-bold text-white">{githubUser.public_gists}</div>
                    <div className="text-sm text-purple-200">Public Gists</div>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-purple-200">
                  <p>
                    <span className="font-semibold text-white">Account Created:</span>{" "}
                    {new Date(githubUser.created_at).toLocaleDateString()}
                  </p>
                  <p>
                    <span className="font-semibold text-white">Last Updated:</span>{" "}
                    {new Date(githubUser.updated_at).toLocaleDateString()}
                  </p>
                  <p>
                    <span className="font-semibold text-white">Profile URL:</span>{" "}
                    <a
                      href={githubUser.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:underline"
                    >
                      {githubUser.html_url}
                    </a>
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-purple-200">Failed to load GitHub user information</div>
            )}
          </CardContent>
        </Card>

        {/* GitHub Repositories */}
        <Card className="border-purple-500/20 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Database className="h-5 w-5" />
              GitHub Repositories
            </CardTitle>
            <CardDescription className="text-purple-200">
              Fetched using:{" "}
              <code className="rounded bg-slate-800 px-1 py-0.5">
                gh repo list --json name,description,url,createdAt,updatedAt,stargazerCount,forkCount
              </code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reposLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
              </div>
            ) : repos && repos.length > 0 ? (
              <div className="space-y-4">
                {repos.map((repo: any) => (
                  <div
                    key={repo.name}
                    className="rounded-lg border border-purple-500/20 bg-slate-800/50 p-4"
                  >
                    <div className="mb-2 flex items-start justify-between">
                      <div>
                        <h4 className="text-lg font-semibold text-white">{repo.name}</h4>
                        {repo.description && (
                          <p className="mt-1 text-sm text-purple-200">{repo.description}</p>
                        )}
                      </div>
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-400 hover:text-purple-300"
                      >
                        <ExternalLink className="h-5 w-5" />
                      </a>
                    </div>
                    <div className="flex gap-4 text-sm text-purple-200">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4" />
                        {repo.stargazerCount}
                      </div>
                      <div className="flex items-center gap-1">
                        <GitFork className="h-4 w-4" />
                        {repo.forkCount}
                      </div>
                      <div>Updated: {new Date(repo.updatedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-purple-200">
                No repositories found. This is expected for new GitHub accounts.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Capabilities Section */}
        <Card className="mt-8 border-purple-500/20 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">GitHub Integration Capabilities</CardTitle>
            <CardDescription className="text-purple-200">
              What you can do with the GitHub CLI integration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-purple-200">
              <div>
                <h4 className="mb-1 font-semibold text-white">Authentication</h4>
                <p className="text-sm">
                  The GitHub CLI is pre-authenticated and ready to use. No additional setup required.
                </p>
              </div>
              <div>
                <h4 className="mb-1 font-semibold text-white">User Information</h4>
                <p className="text-sm">
                  Fetch detailed user profile information including stats, bio, and account metadata using{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5">gh api user</code>
                </p>
              </div>
              <div>
                <h4 className="mb-1 font-semibold text-white">Repository Management</h4>
                <p className="text-sm">
                  List, create, clone, and manage repositories with commands like{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5">gh repo list</code>,{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5">gh repo create</code>, and{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5">gh repo clone</code>
                </p>
              </div>
              <div>
                <h4 className="mb-1 font-semibold text-white">API Access</h4>
                <p className="text-sm">
                  Full access to the GitHub REST API using{" "}
                  <code className="rounded bg-slate-800 px-1 py-0.5">gh api</code> for custom queries and
                  operations
                </p>
              </div>
              <div>
                <h4 className="mb-1 font-semibold text-white">Deployment</h4>
                <p className="text-sm">
                  Push code to GitHub repositories for version control and deployment workflows
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
