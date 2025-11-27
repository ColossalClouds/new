import { PostContext } from  '@/components/PostContext.js'
import PostDetail from '@/components/PostDetail.js';
import {useContext} from "react";
import {useRouter} from "next/router";

export default function PostPage( {error} ) {

    //Access shared posts from PostContext Provider
    const { posts } = useContext(PostContext);
    const router = useRouter();
    const {id}  = router.query;

    console.log('PostDetails: Router query ID', id);
    console.log('PostDetails: PostContext posts:', posts);

    //Locate the post with the id passed via route parameter
    const post = id ? posts.find(post => post.id === parseInt(id)) : null;

    if(error){
        return (
            <section className="card">
                <p role="alert">{error}</p>
            </section>
        );
    }

    if(!post){
        return (
            <section className="card">
                <p>Loading post...</p>
            </section>
        );
    }

    //Post is found -> render our reusable PostDetail component
    return (
        <PostDetail post={post}/>
    );
}