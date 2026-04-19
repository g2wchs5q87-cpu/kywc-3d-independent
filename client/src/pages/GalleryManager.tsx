import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { AlertCircle, Trash2, Plus, Upload, Loader2 } from "lucide-react";

export default function GalleryManager() {
  const [showCreateAlbum, setShowCreateAlbum] = useState(false);
  const [albumTitle, setAlbumTitle] = useState("");
  const [albumDesc, setAlbumDesc] = useState("");
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null);
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 獲取所有相冊
  const { data: albums = [], isLoading: albumsLoading, refetch: refetchAlbums } = trpc.gallery.getAllAlbums.useQuery();

  // 獲取相冊中的照片
  const { data: photos = [], refetch: refetchPhotos } = trpc.gallery.getPhotosByAlbum.useQuery(
    { albumId: selectedAlbumId! },
    { enabled: !!selectedAlbumId }
  );

  // 建立相冊 mutation
  const createAlbumMutation = trpc.gallery.createAlbum.useMutation({
    onSuccess: () => {
      setMessage({ type: "success", text: "相冊建立成功！" });
      setAlbumTitle("");
      setAlbumDesc("");
      setShowCreateAlbum(false);
      refetchAlbums();
    },
    onError: (error) => {
      setMessage({ type: "error", text: error.message || "建立相冊失敗" });
    },
  });

  // 刪除相冊 mutation
  const deleteAlbumMutation = trpc.gallery.deleteAlbum.useMutation({
    onSuccess: () => {
      setMessage({ type: "success", text: "相冊已刪除" });
      setSelectedAlbumId(null);
      refetchAlbums();
    },
    onError: (error) => {
      setMessage({ type: "error", text: error.message || "刪除失敗" });
    },
  });

  // 刪除照片 mutation
  const deletePhotoMutation = trpc.gallery.deletePhoto.useMutation({
    onSuccess: () => {
      setMessage({ type: "success", text: "照片已刪除" });
      refetchPhotos();
    },
    onError: (error) => {
      setMessage({ type: "error", text: error.message || "刪除失敗" });
    },
  });

  // 上傳照片 mutation
  const uploadPhotoMutation = trpc.gallery.uploadPhoto.useMutation({
    onSuccess: () => {
      setMessage({ type: "success", text: "照片上傳成功！" });
      setUploadingFiles([]);
      setUploadProgress(0);
      setIsUploading(false);
      refetchPhotos();
    },
    onError: (error) => {
      setMessage({ type: "error", text: error.message || "上傳失敗" });
      setIsUploading(false);
    },
  });

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumTitle.trim()) {
      setMessage({ type: "error", text: "請輸入相冊標題" });
      return;
    }
    await createAlbumMutation.mutateAsync({
      title: albumTitle,
      description: albumDesc,
    });
  };

  const handleDeleteAlbum = (albumId: number) => {
    if (confirm("確定要刪除此相冊及其所有照片嗎？")) {
      deleteAlbumMutation.mutate({ albumId });
    }
  };

  const handleDeletePhoto = (photoId: number) => {
    if (confirm("確定要刪除此照片嗎？")) {
      deletePhotoMutation.mutate({ photoId });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadingFiles(Array.from(e.target.files));
    }
  };

  const handleUploadPhotos = async () => {
    if (!selectedAlbumId) {
      setMessage({ type: "error", text: "請先選擇相冊" });
      return;
    }

    if (uploadingFiles.length === 0) {
      setMessage({ type: "error", text: "請選擇至少一個文件" });
      return;
    }

    setIsUploading(true);
    let uploaded = 0;

    try {
      for (const file of uploadingFiles) {
        // 讀取文件為 base64
        const reader = new FileReader();
        const fileBase64 = await new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]); // 移除 data:image/jpeg;base64, 前綴
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        // 上傳到 S3
        await uploadPhotoMutation.mutateAsync({
          albumId: selectedAlbumId,
          fileName: file.name,
          fileBase64,
          mimeType: file.type || "image/jpeg",
          title: file.name.replace(/\.[^/.]+$/, ""), // 移除副檔名作為標題
        });

        uploaded++;
        setUploadProgress(Math.round((uploaded / uploadingFiles.length) * 100));
      }

      setMessage({ type: "success", text: `成功上傳 ${uploaded} 個文件！` });
      setUploadingFiles([]);
      setUploadProgress(0);
      setIsUploading(false);
    } catch (error) {
      setMessage({
        type: "error",
        text: `上傳失敗：${error instanceof Error ? error.message : "未知錯誤"}`,
      });
      setIsUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* 頁面標題 */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">相冊管理</h1>
          <p className="text-muted-foreground mt-1">管理班級相冊和照片</p>
        </div>

        {/* 訊息提示 */}
        {message && (
          <div
            className={`p-4 rounded-lg flex items-start gap-3 ${
              message.type === "success"
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>{message.text}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左側：相冊列表 */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">相冊列表</h2>
                <Button
                  size="sm"
                  onClick={() => setShowCreateAlbum(!showCreateAlbum)}
                  className="gap-1"
                >
                  <Plus className="w-4 h-4" />
                  新增
                </Button>
              </div>

              {/* 建立相冊表單 */}
              {showCreateAlbum && (
                <form onSubmit={handleCreateAlbum} className="mb-4 p-4 bg-muted rounded-lg space-y-3">
                  <Input
                    placeholder="相冊標題"
                    value={albumTitle}
                    onChange={(e) => setAlbumTitle(e.target.value)}
                  />
                  <Textarea
                    placeholder="相冊描述（可選）"
                    value={albumDesc}
                    onChange={(e) => setAlbumDesc(e.target.value)}
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={createAlbumMutation.isPending}
                      className="flex-1"
                    >
                      {createAlbumMutation.isPending ? "建立中..." : "建立"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowCreateAlbum(false)}
                      className="flex-1"
                    >
                      取消
                    </Button>
                  </div>
                </form>
              )}

              {/* 相冊列表 */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {albumsLoading ? (
                  <p className="text-muted-foreground text-sm">加載中...</p>
                ) : albums.length === 0 ? (
                  <p className="text-muted-foreground text-sm">暫無相冊</p>
                ) : (
                  albums.map((album) => (
                    <div
                      key={album.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedAlbumId === album.id
                          ? "bg-primary text-white"
                          : "bg-muted hover:bg-muted/80"
                      }`}
                      onClick={() => setSelectedAlbumId(album.id)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{album.title}</p>
                          <p className="text-xs opacity-75">
                            {new Date(album.createdAt).toLocaleDateString("zh-TW")}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAlbum(album.id);
                          }}
                          className="p-1 hover:bg-red-500/20 rounded text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* 右側：照片管理 */}
          <div className="lg:col-span-2">
            {selectedAlbumId ? (
              <Card className="p-6">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-4">
                    {albums.find((a) => a.id === selectedAlbumId)?.title} - 照片管理
                  </h2>

                  {/* 上傳區域 */}
                  <div className="mb-6 p-6 border-2 border-dashed border-border rounded-lg text-center hover:bg-muted/50 transition-colors">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <label className="cursor-pointer">
                      <p className="text-sm font-medium">點擊或拖放上傳照片</p>
                      <p className="text-xs text-muted-foreground mt-1">支持 JPG、PNG、WebP</p>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileSelect}
                        disabled={isUploading}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {uploadingFiles.length > 0 && (
                    <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          已選擇 {uploadingFiles.length} 個文件
                        </p>
                        <div className="text-xs text-blue-700 mt-1 max-h-24 overflow-y-auto">
                          {uploadingFiles.map((f, i) => (
                            <div key={i}>{f.name}</div>
                          ))}
                        </div>
                      </div>

                      {isUploading && (
                        <div>
                          <div className="w-full bg-blue-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                          <p className="text-xs text-blue-700 mt-1">
                            上傳進度: {uploadProgress}%
                          </p>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          onClick={handleUploadPhotos}
                          disabled={isUploading}
                          className="flex-1 gap-1"
                        >
                          {isUploading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              上傳中...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4" />
                              開始上傳
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setUploadingFiles([]);
                            setUploadProgress(0);
                          }}
                          disabled={isUploading}
                          className="flex-1"
                        >
                          清除
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 照片列表 */}
                <div>
                  <h3 className="text-sm font-semibold mb-3">相冊中的照片</h3>
                  {photos.length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-8">
                      此相冊暫無照片
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {photos.map((photo) => (
                        <div key={photo.id} className="relative group">
                          <img
                            src={photo.s3Url}
                            alt={photo.title || "照片"}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            onClick={() => handleDeletePhoto(photo.id)}
                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {photo.title && (
                            <p className="text-xs mt-1 truncate font-medium">{photo.title}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ) : (
              <Card className="p-6 text-center text-muted-foreground">
                <p>請從左側選擇相冊以管理照片</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
