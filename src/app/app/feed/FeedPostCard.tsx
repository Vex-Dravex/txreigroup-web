"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

type FeedPost = {
  id: string;
  user_id: string;
  title: string | null;
  description: string | null;
  caption?: string | null;
  image_url: string | null;
  images: string[] | null;
  created_at: string;
  profile: {
    id: string;
    display_name: string | null;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
    role: string | null;
  } | null;
};

const DESCRIPTION_LIMIT = 180;

const formatRoleLabel = (role: string | null) => {
  if (!role) return "member";
  return role.replaceAll("_", " ");
};

export default function FeedPostCard({ post }: { post: FeedPost }) {
  const [activeImage, setActiveImage] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const postImages = useMemo(() => {
    if (post.images && post.images.length > 0) return post.images;
    if (post.image_url) return [post.image_url];
    return [];
  }, [post.images, post.image_url]);

  const content = post.description || post.caption || "";
  const shouldTruncate = content.length > DESCRIPTION_LIMIT;
  const displayedDescription =
    shouldTruncate && !expanded
      ? `${content.slice(0, DESCRIPTION_LIMIT).trimEnd()}...`
      : content;

  const name =
    post.profile?.display_name ||
    [post.profile?.first_name, post.profile?.last_name].filter(Boolean).join(" ") ||
    "HTX Investor";

  const roleLabel = formatRoleLabel(post.profile?.role || null);
  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true });

  const toggleLike = () => {
    setIsLiked((prev) => {
      const next = !prev;
      setLikeCount((count) => Math.max(0, count + (next ? 1 : -1)));
      return next;
    });
  };

  const goPrev = () => {
    setActiveImage((prev) => (prev === 0 ? postImages.length - 1 : prev - 1));
  };

  const goNext = () => {
    setActiveImage((prev) => (prev === postImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between p-4">
        <Link href={`/app/profile/${post.user_id}`} className="group flex items-center gap-3">
          {post.profile?.avatar_url ? (
            <img
              src={post.profile.avatar_url}
              alt={name}
              className="h-10 w-10 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-800"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-200 text-sm font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="leading-tight">
            <div className="text-sm font-semibold text-zinc-900 transition-colors group-hover:text-purple-600 dark:text-zinc-100 dark:group-hover:text-purple-400">
              {name}
            </div>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-purple-600 dark:text-purple-400">
                {roleLabel}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">{timeAgo}</span>
            </div>
          </div>
        </Link>
      </div>

      <div className="px-4 pb-3">
        {post.title && <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">{post.title}</h3>}
        {content && (
          <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {displayedDescription}
            {shouldTruncate && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="ml-1 font-medium text-purple-600 transition-colors hover:text-purple-500 dark:text-purple-400"
              >
                {expanded ? "show less" : "read more"}
              </button>
            )}
          </p>
        )}
      </div>

      {postImages.length > 0 && (
        <div className="relative border-y border-zinc-200 bg-black dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="block w-full"
            aria-label="Open image"
          >
            <img
              src={postImages[activeImage]}
              alt={post.title || "Feed image"}
              className="h-auto max-h-[620px] w-full object-cover"
            />
          </button>

          {postImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-zinc-100 transition hover:bg-black/80"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-zinc-100 transition hover:bg-black/80"
                aria-label="Next image"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                {postImages.map((_, idx) => (
                  <button
                    key={`${post.id}-dot-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-1.5 w-1.5 rounded-full transition ${
                      idx === activeImage ? "bg-white" : "bg-white/40"
                    }`}
                    aria-label={`Go to image ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex items-center gap-5 p-4 text-zinc-500 dark:text-zinc-400">
        <motion.button
          type="button"
          onClick={toggleLike}
          whileTap={{ scale: 0.88 }}
          animate={isLiked ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ duration: 0.25 }}
          className={`inline-flex items-center gap-1.5 transition-colors ${
            isLiked ? "text-pink-500" : "hover:text-pink-500"
          }`}
          aria-label="Like post"
        >
          <Heart className="h-5 w-5" fill={isLiked ? "currentColor" : "none"} />
          <span className="text-xs font-semibold">{likeCount}</span>
        </motion.button>

        <button type="button" className="inline-flex items-center gap-1.5 transition hover:text-zinc-200" aria-label="Comment">
          <MessageCircle className="h-5 w-5" />
        </button>
        <button type="button" className="inline-flex items-center gap-1.5 transition hover:text-zinc-200" aria-label="Share">
          <Send className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setIsSaved((prev) => !prev)}
          className={`ml-auto transition ${isSaved ? "text-purple-500" : "hover:text-purple-500"}`}
          aria-label="Save post"
        >
          <Bookmark className="h-5 w-5" fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      <AnimatePresence>
        {isModalOpen && postImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <button
              type="button"
              className="absolute right-4 top-4 rounded-full bg-zinc-900/80 p-2 text-zinc-100"
              onClick={() => setIsModalOpen(false)}
              aria-label="Close image viewer"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              src={postImages[activeImage]}
              alt={post.title || "Feed image"}
              className="max-h-[90vh] w-auto max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
