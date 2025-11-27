import {useEffect, useState} from "react";
import {PostContext} from "@/components/PostContext";
import {useContext} from "react";
import PostList from "@/components/PostList";

export default function BlogCSR() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const {setPosts: setGlobalPosts} = useContext(PostContext);

    // This is Key to CSR
    // useEffect runs ONLY in the browser (after page completes loading)
    // No data is fetched at build time -> page starts empty
    useEffect( () => {
        fetch('/api/posts')
            .then(r => r.json())
            .then(data => {
                setPosts(data);
                setGlobalPosts(data);
                setLoading(false);
            });
    }, [setGlobalPosts]);

    if(loading) return  <p>Loading posts (CSR)... </p>

    return (
        <section className="card">
            <h1>Blog - CSR (Client-Side)</h1>
            { /* Posts only appear after JavaScript runs and fetches data */ }
            <PostList posts={posts}/>
        </section>
    );

}
// No getStaticProps or getServerSideProps = No Server Rendering
// This page is 100% client side rendered