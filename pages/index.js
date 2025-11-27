// pages/index.js — Home page with server-side pagination
// Week 11 - Day 1: Renders only content — layout is in Layout.js
import { useContext } from 'react';
import { useRouter } from 'next/router';
import Counter from '@/components/Counter.js';
import PostForm from '@/components/PostForm.js';
import PostList from '@/components/PostList.js';
import PostFilter from '@/components/PostFilter.js';
import { PostContext } from '@/components/PostContext.js';

export default function Home({ posts, error, page, totalPosts, totalPages }) {
    const { setPosts } = useContext(PostContext);
    const router = useRouter();

    if (posts && !error) setPosts(posts);

    const handlePageChange = (newPage) => {
        router.push(`/?page=${newPage}`);
    };

    return (
        <>
            <section className="card"><Counter /></section>
            <section className="card"><PostForm /></section>
            <section className="card"><PostFilter /></section>

            <section className="card">
                {error ? (
                    <p role="alert">{error}</p>
                ) : (
                    <PostList
                        page={page}
                        totalPosts={totalPosts}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                )}
            </section>

            <section className="card">
                <h1>Hello React</h1>
                <p>Welcome to our INFT 3102 blog platform!</p>
                <img
                    src="/assets/images/placeholder.webp"
                    alt="Blog placeholder"
                    width="300"
                    height="200"
                />
            </section>
        </>
    );
}

export async function getServerSideProps({ query }) {
    const spaceId = process.env.CONTENTFUL_SPACE_ID;
    const accessToken = process.env.CONTENTFUL_ACCESS_TOKEN;
    const envId = process.env.CONTENTFUL_ENV || 'master';
    const contentType = 'post';
    const limit = 5;
    const page = parseInt(query.page || '1', 10);
    const skip = (page - 1) * limit;

    try {
        const url = `https://cdn.contentful.com/spaces/${spaceId}/environments/${envId}/entries?content_type=${contentType}&access_token=${accessToken}&limit=${limit}&skip=${skip}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch posts (${res.status})`);
        const data = await res.json();
        const posts = (data.items || []).map(item => ({
            id: item.sys.id,
            title: item.fields.title,
            content: item.fields.body,
            author: item.fields.author,
            image: item.fields.image?.fields?.file?.url || null,
        }));
        const totalPosts = data.total || 0;
        const totalPages = Math.ceil(totalPosts / limit);
        return { props: { posts, error: null, page, totalPosts, totalPages } }; // ← CORRECT
    } catch (err) {
        return { props: { posts: [], error: err.message, page: 1, totalPosts: 0, totalPages: 1 } };
    }
}