import {PostContext} from "@/components/PostContext";
import {useContext, useEffect} from "react";
import PostList from "@/components/PostList";

export default function BlogSSG( {posts} ){

    const {setPosts} = useContext(PostContext);

    // This runs in the browser (client-side)
    // We take the posts that were prefetched at build time
    // and put them into our global PostContext so all components can use them
    useEffect(() => {
        if(posts) setPosts(posts)
    }, [posts, setPosts]);

    return (
        <section className="card">
            <h1>Blog - SSG + ISR (Fast Fetch)</h1>
            { /* We pass posts directly to PostList so it renders immediately */}
            <PostList posts={posts}/>
        </section>
    );
}

// getStaticProps run at BUILD TIME (or during revalidation)
// This is what makes it STATIC SITE GENERATION (SSG)
export async function getStaticProps(){
    const response = await fetch('http://localhost:3000/api/posts');
    const posts = await response.json();

    return {
        props: {
            posts
        },
        // The line (below) enable ISR (Incremental Static Regeneration)
        // Every 60 seconds, Next.js will re-run getStaticProps in the background
        // If data changed -> new version is built -> next visitor gets fresh data
        // But previous visitors still see cached versions
        revalidate: 60   //60 seconds
    };

}