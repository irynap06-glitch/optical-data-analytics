import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE, getLoginUrl } from "@/const";
import { BarChart3, Database, Github, Upload } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Database className="h-6 w-6 text-purple-400" />
            <span className="text-xl font-bold text-white">{APP_TITLE}</span>
          </div>
          <div className="flex items-center gap-4">
            {!loading && (
              <>
                {isAuthenticated ? (
                  <Link href="/dashboard">
                    <Button variant="default" className="bg-purple-600 hover:bg-purple-700">
                      Go to Dashboard
                    </Button>
                  </Link>
                ) : (
                  <a href={getLoginUrl()}>
                    <Button variant="default" className="bg-purple-600 hover:bg-purple-700">
                      Sign In
                    </Button>
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="mb-6 text-5xl font-bold text-white md:text-6xl">
          Optical Data Analytics Platform
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-xl text-purple-200">
          Upload, analyze, and visualize your optical measurement data with powerful tools and
          seamless GitHub integration
        </p>
        <div className="flex justify-center gap-4">
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700">
                Get Started
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700">
                Get Started
              </Button>
            </a>
          )}
          <Link href="/github">
            <Button size="lg" variant="outline" className="border-purple-400 text-white hover:bg-purple-900/50">
              View GitHub Integration
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-3">
          <Card className="border-purple-500/20 bg-slate-900/50 backdrop-blur">
            <CardHeader>
              <Upload className="mb-2 h-10 w-10 text-purple-400" />
              <CardTitle className="text-white">Easy CSV Upload</CardTitle>
              <CardDescription className="text-purple-200">
                Upload optical data from CSV files with automatic parsing and validation
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-purple-500/20 bg-slate-900/50 backdrop-blur">
            <CardHeader>
              <BarChart3 className="mb-2 h-10 w-10 text-purple-400" />
              <CardTitle className="text-white">Interactive Tables</CardTitle>
              <CardDescription className="text-purple-200">
                View and analyze your data with sortable, filterable tables and real-time updates
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-purple-500/20 bg-slate-900/50 backdrop-blur">
            <CardHeader>
              <Github className="mb-2 h-10 w-10 text-purple-400" />
              <CardTitle className="text-white">GitHub Integration</CardTitle>
              <CardDescription className="text-purple-200">
                Seamlessly connect with GitHub to manage repositories and track activity
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/20 py-8">
        <div className="container mx-auto px-4 text-center text-purple-200">
          <p>Built with modern web technologies and powered by Manus</p>
        </div>
      </footer>
    </div>
  );
}
