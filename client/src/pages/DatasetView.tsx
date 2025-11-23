import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Database, Github, Loader2 } from "lucide-react";
import { Link, useParams } from "wouter";

export default function DatasetView() {
  const { id } = useParams<{ id: string }>();
  const datasetId = parseInt(id || "0");
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();

  const { data: dataset, isLoading: datasetLoading } = trpc.datasets.get.useQuery(
    { id: datasetId },
    { enabled: isAuthenticated && datasetId > 0 }
  );

  const { data: opticalDataResult, isLoading: dataLoading } = trpc.opticalData.list.useQuery(
    { datasetId, limit: 1000, offset: 0 },
    { enabled: isAuthenticated && datasetId > 0 }
  );

  if (authLoading || datasetLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Card className="w-full max-w-md border-purple-500/20 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">Authentication Required</CardTitle>
            <CardDescription className="text-purple-200">
              Please sign in to view datasets
            </CardDescription>
          </CardHeader>
          <CardContent>
            <a href={getLoginUrl()}>
              <Button className="w-full bg-purple-600 hover:bg-purple-700">Sign In</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Card className="w-full max-w-md border-purple-500/20 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">Dataset Not Found</CardTitle>
            <CardDescription className="text-purple-200">
              The requested dataset could not be found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button className="w-full bg-purple-600 hover:bg-purple-700">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const opticalData = opticalDataResult?.data || [];
  const total = opticalDataResult?.total || 0;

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
            <Link href="/dashboard">
              <Button variant="ghost" className="text-white hover:bg-purple-900/50">
                Dashboard
              </Button>
            </Link>
            <Link href="/github">
              <Button variant="ghost" className="text-white hover:bg-purple-900/50">
                <Github className="mr-2 h-4 w-4" />
                GitHub
              </Button>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-purple-200">{user?.name || user?.email}</span>
            <Button variant="outline" size="sm" onClick={() => logout()} className="border-purple-400 text-white hover:bg-purple-900/50">
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="text-purple-200 hover:bg-purple-900/50">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <Card className="mb-6 border-purple-500/20 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">{dataset.name}</CardTitle>
            <CardDescription className="text-purple-200">
              {dataset.description || "No description"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 text-sm text-purple-200 md:grid-cols-3">
              <div>
                <span className="font-semibold text-white">File:</span> {dataset.fileName}
              </div>
              <div>
                <span className="font-semibold text-white">Total Rows:</span> {total}
              </div>
              <div>
                <span className="font-semibold text-white">Created:</span>{" "}
                {new Date(dataset.createdAt).toLocaleString()}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20 bg-slate-900/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">Optical Data</CardTitle>
            <CardDescription className="text-purple-200">
              Showing {opticalData.length} of {total} records
            </CardDescription>
          </CardHeader>
          <CardContent>
            {dataLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
              </div>
            ) : opticalData.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-purple-500/20 hover:bg-purple-900/20">
                      <TableHead className="text-purple-200">Wavelength</TableHead>
                      <TableHead className="text-purple-200">Intensity</TableHead>
                      <TableHead className="text-purple-200">Transmittance</TableHead>
                      <TableHead className="text-purple-200">Reflectance</TableHead>
                      <TableHead className="text-purple-200">Absorbance</TableHead>
                      <TableHead className="text-purple-200">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {opticalData.map((row) => (
                      <TableRow key={row.id} className="border-purple-500/20 hover:bg-purple-900/20">
                        <TableCell className="text-white">{row.wavelength || "-"}</TableCell>
                        <TableCell className="text-white">{row.intensity || "-"}</TableCell>
                        <TableCell className="text-white">{row.transmittance || "-"}</TableCell>
                        <TableCell className="text-white">{row.reflectance || "-"}</TableCell>
                        <TableCell className="text-white">{row.absorbance || "-"}</TableCell>
                        <TableCell className="text-white">{row.timestamp || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="py-12 text-center text-purple-200">No data available</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
