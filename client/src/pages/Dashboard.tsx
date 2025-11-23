import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Database, Github, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { APP_TITLE, getLoginUrl } from "@/const";

export default function Dashboard() {
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { data: datasets, isLoading, refetch } = trpc.datasets.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createDataset = trpc.datasets.create.useMutation({
    onSuccess: () => {
      refetch();
      setUploadDialogOpen(false);
      toast.success("Dataset uploaded successfully");
    },
    onError: (error) => {
      toast.error("Failed to upload dataset: " + error.message);
      setUploading(false);
    },
  });

  const deleteDataset = trpc.datasets.delete.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Dataset deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete dataset: " + error.message);
    },
  });

  const uploadOpticalData = trpc.opticalData.upload.useMutation({
    onError: (error) => {
      toast.error("Failed to upload data: " + error.message);
      setUploading(false);
    },
  });

  const handleFileUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const file = formData.get("file") as File;

    if (!file) {
      toast.error("Please select a file");
      setUploading(false);
      return;
    }

    try {
      // Read CSV file
      const text = await file.text();
      const lines = text.split("\n").filter((line) => line.trim());
      
      if (lines.length < 2) {
        toast.error("CSV file must contain headers and at least one data row");
        setUploading(false);
        return;
      }

      // Parse CSV headers
      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
      
      // Parse CSV data
      const parsedData = lines.slice(1).map((line) => {
        const values = line.split(",");
        const row: Record<string, string> = {};
        headers.forEach((header, index) => {
          if (values[index]) {
            row[header] = values[index].trim();
          }
        });
        return row;
      });

      // Upload file to storage (simulated - in real app would use storagePut)
      const fileKey = `datasets/${Date.now()}-${file.name}`;
      const fileUrl = `https://storage.example.com/${fileKey}`;

      // Create dataset
      const result = await createDataset.mutateAsync({
        name,
        description,
        fileName: file.name,
        fileUrl,
        fileKey,
        rowCount: parsedData.length,
      });

      // Upload optical data
      await uploadOpticalData.mutateAsync({
        datasetId: result.id,
        data: parsedData,
      });

      setUploading(false);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to process CSV file");
      setUploading(false);
    }
  };

  if (authLoading) {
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
              Please sign in to access the dashboard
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">My Datasets</h1>
            <p className="text-purple-200">Manage and analyze your optical data</p>
          </div>
          <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="mr-2 h-4 w-4" />
                Upload Dataset
              </Button>
            </DialogTrigger>
            <DialogContent className="border-purple-500/20 bg-slate-900 text-white">
              <DialogHeader>
                <DialogTitle>Upload Optical Data</DialogTitle>
                <DialogDescription className="text-purple-200">
                  Upload a CSV file containing optical measurements
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleFileUpload} className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-white">Dataset Name</Label>
                  <Input
                    id="name"
                    name="name"
                    required
                    className="border-purple-500/20 bg-slate-800 text-white"
                    placeholder="e.g., Optical Measurements 2024"
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="text-white">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    name="description"
                    className="border-purple-500/20 bg-slate-800 text-white"
                    placeholder="Brief description of the dataset"
                  />
                </div>
                <div>
                  <Label htmlFor="file" className="text-white">CSV File</Label>
                  <Input
                    id="file"
                    name="file"
                    type="file"
                    accept=".csv"
                    required
                    className="border-purple-500/20 bg-slate-800 text-white"
                  />
                  <p className="mt-1 text-xs text-purple-300">
                    CSV should contain columns like: wavelength, intensity, transmittance, reflectance, absorbance
                  </p>
                </div>
                <Button type="submit" disabled={uploading} className="w-full bg-purple-600 hover:bg-purple-700">
                  {uploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
          </div>
        ) : datasets && datasets.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {datasets.map((dataset) => (
              <Card key={dataset.id} className="border-purple-500/20 bg-slate-900/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-white">{dataset.name}</CardTitle>
                  <CardDescription className="text-purple-200">
                    {dataset.description || "No description"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-purple-200">
                    <p>File: {dataset.fileName}</p>
                    <p>Rows: {dataset.rowCount}</p>
                    <p>Created: {new Date(dataset.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link href={`/dataset/${dataset.id}`}>
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                        View Data
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-500/50 text-red-400 hover:bg-red-900/50"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this dataset?")) {
                          deleteDataset.mutate({ id: dataset.id });
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-purple-500/20 bg-slate-900/50 backdrop-blur">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Database className="mb-4 h-16 w-16 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold text-white">No datasets yet</h3>
              <p className="mb-4 text-purple-200">Upload your first optical data CSV file to get started</p>
              <Button onClick={() => setUploadDialogOpen(true)} className="bg-purple-600 hover:bg-purple-700">
                <Plus className="mr-2 h-4 w-4" />
                Upload Dataset
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
