import {createContext, useState} from 'react'

//Components will access data via useContext(PostContext)
export const PostContext = createContext(null);

export function PostProvider( { children } ){

    const [posts, setPosts ] = useState([
        {id: 1, title: 'First Draft', content: 'Content of first draft'},
        {id: 2, title: 'Second Draft', content: 'Content of second draft'}
    ]);

    // Uses an updater (to create a new array instead of mutating the existing array)
    const addPost = (title, content) => {
        const newPost = {
            id: posts.length + 1,
            title: title,
            content: content || 'No content provided'
        };
        setPosts([...posts, newPost]);
    }

    //Provide posts + addPost to all descendants equally
    //Any child can call useContext(PostContext) to read/modify post data
    return (
        <PostContext.Provider value={{ posts, setPosts, addPost }}>
            { children }
        </PostContext.Provider>
    )

}