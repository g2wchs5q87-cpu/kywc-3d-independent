// KYWC 3D班網 — 班級相冊頁面
// 設計：港式制服藍，相冊網格，燈箱查看

import { useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function Gallery() {
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  // 獲取所有相冊
  const { data: albums = [], isLoading: albumsLoading, error: albumsError } = trpc.gallery.getAllAlbums.useQuery();

  // 獲取選中相冊的照片
  const { data: photos = [] } = trpc.gallery.getPhotosByAlbum.useQuery(
    { albumId: selectedAlbumId! },
    { enabled: !!selectedAlbumId }
  );

  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId);
  const currentPhoto = photos[selectedPhotoIndex];

  return (
    <Layout>
      {/* 頁面標題 */}
      <div className="bg-primary text-white py-10">
        <div className="container">
          <div className="flex items-center gap-2 text-blue-200 text-sm mb-2">
            <Link href="/" className="hover:text-white">首頁</Link>
            <i className="fa fa-chevron-right text-xs" />
            <span>班級相冊</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">班級相冊</h1>
          <p className="text-blue-200 text-sm mt-1">記錄每一個珍貴的班級時刻</p>
        </div>
      </div>

      <div className="py-10">
        <div className="container">
          {albumsLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : albumsError ? (
            <div className="text-center py-20 text-muted-foreground">
              <i className="fa fa-exclamation-triangle text-4xl mb-4 block text-red-500" />
              <p className="text-red-600">載入相冊時出錯</p>
              <p className="text-sm mt-2">{albumsError.message}</p>
            </div>
          ) : albums.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <i className="fa fa-image text-4xl mb-4 block" />
              <p>暫無相冊</p>
            </div>
          ) : (
            <>
              {/* 相冊網格 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                {albums.map((album) => {
                  // 獲取相冊的第一張照片作為封面
                  const coverPhoto = photos.find((p) => p.albumId === album.id);
                  return (
                    <div
                      key={album.id}
                      className="bg-white rounded-xl border border-border shadow-sm overflow-hidden card-hover cursor-pointer transition-all hover:shadow-md"
                      onClick={() => setSelectedAlbumId(album.id)}
                    >
                      <div className="relative aspect-video overflow-hidden bg-muted">
                        {coverPhoto ? (
                          <img
                            src={coverPhoto.s3Url}
                            alt={album.title}
                            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <i className="fa fa-image text-3xl" />
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-foreground mb-1">{album.title}</h3>
                        <p className="text-muted-foreground text-xs mb-2">
                          <i className="fa fa-calendar-o mr-1" />
                          {new Date(album.createdAt).toLocaleDateString("zh-TW")}
                        </p>
                        {album.description && (
                          <p className="text-muted-foreground text-sm line-clamp-2">{album.description}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 燈箱查看 */}
              {selectedAlbum && photos.length > 0 && (
                <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
                  <div className="max-w-4xl w-full">
                    {/* 關閉按鈕 */}
                    <button
                      onClick={() => setSelectedAlbumId(null)}
                      className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
                    >
                      <i className="fa fa-times text-2xl" />
                    </button>

                    {/* 主要圖片 */}
                    <div className="mb-4">
                      <img
                        src={currentPhoto.s3Url}
                        alt={currentPhoto.title || "照片"}
                        className="w-full max-h-[70vh] object-contain rounded-lg"
                      />
                    </div>

                    {/* 照片資訊 */}
                    <div className="text-white text-center mb-6">
                      <h3 className="text-xl font-semibold mb-2">{selectedAlbum.title}</h3>
                      {currentPhoto.title && (
                        <p className="text-gray-300 mb-1">{currentPhoto.title}</p>
                      )}
                      <p className="text-sm text-gray-400">
                        {selectedPhotoIndex + 1} / {photos.length}
                      </p>
                    </div>

                    {/* 導航按鈕 */}
                    <div className="flex items-center justify-between gap-4">
                      <button
                        onClick={() =>
                          setSelectedPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length)
                        }
                        className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors"
                      >
                        <i className="fa fa-chevron-left mr-2" />
                        上一張
                      </button>

                      {/* 縮圖列表 */}
                      <div className="flex-1 overflow-x-auto flex gap-2 pb-2">
                        {photos.map((photo, idx) => (
                          <button
                            key={photo.id}
                            onClick={() => setSelectedPhotoIndex(idx)}
                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                              idx === selectedPhotoIndex
                                ? "border-white"
                                : "border-white/30 hover:border-white/60"
                            }`}
                          >
                            <img
                              src={photo.s3Url}
                              alt={`縮圖 ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() =>
                          setSelectedPhotoIndex((prev) => (prev + 1) % photos.length)
                        }
                        className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors"
                      >
                        下一張
                        <i className="fa fa-chevron-right ml-2" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
