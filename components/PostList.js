import {useContext} from 'react';
import {PostContext} from './PostContext.js';
import Link from "next/link";
import {AuthContext} from "@/components/AuthContext";

export default function PostList({
                                     posts: propPosts,
                                     page = 1,
                                     totalPosts,
                                     totalPages = 1,
                                     onPageChange
                                 }) {

    //Access posts from PostContext...
    const {posts: contextPosts, setPosts} = useContext(PostContext);
    const { user } = useContext(AuthContext);

    //Use prop posts if provided, otherwise contextPosts, otherwise empty array
    const posts = propPosts || contextPosts || [];

    const handleRemove = (postId) => {
        if(setPosts) {
            setPosts(posts.filter(post => post.id !== postId));
        }
    }

    const handleDelete = async (postId) => {
        if (!confirm('Delete this post?')) return;

        try {
            const res = await fetch(`/api/posts?postId=${postId}`, {method: 'DELETE'});
            if (res.ok) {
                handleRemove(postId);
            } else {
                alert('Failed tro delete');
            }
        } catch (err) {
            alert('Network error, failed to delete');
        }
    }

    if (posts.length === 0) {
        return <p>No posts available</p>
    }


    return (
        <div className="post-list">
            <h3>Blog Posts {totalPosts !== undefined && `(Page ${page} of ${totalPages}, Total: ${totalPages})`}</h3>
            <ul>
                {posts.map((post) => (
                    <li key={post.id}>
                        <Link href={`/blog/post/${post.id}`}>
                            <span>{post.title} {post.author ? `by ${post.author}` : ''}</span>
                        </Link>
                        {(post.author === user?.email || user?.role === 'admin') && (
                            <div style={{display: 'flex', gap: '0.5rem'}}>
                                <Link href={`/dashboard/edit/${post.id}`} className="edit-link">
                                    Edit
                                </Link>
                                <button onClick={() => handleDelete(post.id)} className="delete-btn">
                                    Delete
                                </button>
                            </div>
                        )}
                    </li>
                ))}
            </ul>

            {onPageChange && (
                <div className="pagination">
                    <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
                        Previous
                    </button>
                    <span>Page {page} of {totalPages}</span>
                    <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
                        Next
                    </button>
                </div>
            )}

        </div>
    );
}