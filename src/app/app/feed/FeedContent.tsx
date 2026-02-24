"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import FeedPostCard from "./FeedPostCard";
import FeedSkeleton from "./FeedSkeleton";

export type FeedPost = {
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

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function FeedContent({ initialPosts }: { initialPosts: FeedPost[] }) {
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsHydrating(false), 180);
    return () => window.clearTimeout(timer);
  }, []);

  if (isHydrating) {
    return <FeedSkeleton />;
  }

  if (!initialPosts.length) {
    return (
      <div className="mx-auto flex w-full max-w-[600px] px-4 py-10">
        <div className="w-full rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">No posts yet.</h2>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Be the first to share a deal!</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={listVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto flex w-full max-w-[600px] flex-col gap-6 px-4 py-6"
    >
      {initialPosts.map((post) => (
        <motion.div key={post.id} variants={itemVariants}>
          <FeedPostCard post={post} />
        </motion.div>
      ))}
    </motion.div>
  );
}
