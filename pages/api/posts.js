//Simulate a microservice for filtering posts
//GOAL: to add api to filter post by author

import {verifyToken} from "@/lib/auth";
import {version} from "react";
import {NextResponse as updateRep} from "next/server";

export default async function handler(req, res) {

    const SPACE_ID = process.env.CONTENTFUL_SPACE_ID;
    const CDA_TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN;
    const CMA_TOKEN = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
    const ENV = 'master';
    const LOCALE = 'en-US'; // REQUIRED


    function requireAuth(handler) {
        return async (req, res) => {
            const token = req.cookies?.token;
            const payload = verifyToken(token);
            if (!payload) return res.status(401).json({error: "Authentication Required"});
            req.user = payload;
            return handler(req, res);
        };
    }

    // ==================================
    // GET: Fetch posts (filtered by author *if* provided)
    // Uses Content Delivery API (cdn) = fast, distributed network
    if (req.method === 'GET') {
        try {
            const url = `https://cdn.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries?content_type=post&access_token=${CDA_TOKEN}`;
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error('Failed to fetch Contentful posts: ' + response.statusText);
            }
            const data = await response.json();
            const posts = (data.items || []).map(item => ({
                id: item.sys.id,
                title: item.fields.title,
                content: item.fields.body,
                author: item.fields.author,
                category: item.fields.category,
                image: item.fields.image?.fields?.file?.url || null,
                sys: {version: item.sys.version}
            }));
            return res.status(200).json(posts);

        } catch (error) {
            return res.status(500).json({error: 'Failed to fetch posts: ' + error.message});
        }
    }

    if (req.method === 'POST') {

        return requireAuth(async (req, res) => {
            const {title, body, author, category} = req.body || {};
            if (!title || !body || !author || !category) {
                return res.status(400).json({error: 'Missing required fields: title, body, author'});
            }

            try {
                const createResponse = await fetch(
                    `https://api.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries`,
                    {
                        method: 'POST',
                        headers: {
                            Authorization: `Bearer ${CMA_TOKEN}`,
                            'Content-Type': 'application/vnd.contentful.management.v1+json',
                            'X-Contentful-Content-Type': 'post',
                        },
                        body: JSON.stringify({
                                content_type_id: 'post',
                                fields: {
                                    title: {[LOCALE]: title},      // CORRECT
                                    body: {[LOCALE]: body},        // CORRECT
                                    author: {[LOCALE]: author},    // CORRECT
                                    category: {[LOCALE]: category} // CORRECT
                                }
                            }
                        )
                    }
                );

                if (!createResponse.ok) {
                    const text = await createResponse.text();
                    throw new Error(`Failed to create post entry: ${createResponse.status} ${text}`);
                }

                const created = await createResponse.json();
                const entryId = created.sys.id;
                const version = created.sys.version;

                const publishResponse = await fetch(
                    `https://api.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries/${entryId}/published`,
                    {
                        method: 'PUT',
                        headers: {
                            Authorization: `Bearer ${CMA_TOKEN}`,
                            'X-Contentful-Version': String(version)
                        }
                    },
                );

                if (!publishResponse.ok) {
                    const text = await publishResponse.text();
                    throw new Error(`Failed to publish post entry: ${publishResponse.status} ${text}`);
                }

                return res.status(201).json({
                    id: entryId,
                    title,
                    body,
                    author,
                    category,
                    published: true,
                    message: 'Post created and published successfully'
                });
            } catch (error) {
                console.error('Error creating post: ' + error.message);
                return res.status(500).json({error: 'Failed to create post: ' + error.message});
            }

        })(req, res);
    }

    //EDIT or UPDATE an existing Blog Post
    if (req.method === 'PUT') {
        return requireAuth(async (req, res) => {
            const {id, title, body, author, category} = req.body || {};
            if (!id || !title || !body || !author || !category) {
                return res.status(400).json({error: 'Missing required fields: title, body, author'});
            }

            try{
                const entryRep = await fetch(`https://api.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries/${id}`, {
                    headers: {
                        Authorization: `Bearer ${CMA_TOKEN}`,
                        'Content-Type': 'application/vnd.contentful.management.v1+json',
                    }
                });

                if(!entryRep.ok){
                    const err = await entryRep.text();
                    throw new Error(`Failed to create post: ${err}`);
                }

                const entry = await entryRep.json();
                const currentVersion = entry.sys.version;

                if(entry.fields.author?.[LOCALE] !== req.user.email && req.user.role !== 'admin'){
                    return res.status(403).json({error: 'Forbidden'})
                }

                const updateRes = await fetch(`https://api.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries/${id}`, {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${CMA_TOKEN}`,
                        'Content-Type': 'application/vnd.contentful.management.v1+json',
                        'X-Contentful-Version': String(currentVersion)
                    },
                    body: JSON.stringify({
                        fields: {
                            title: {[LOCALE]: title},
                            body: {[LOCALE]: body},
                            author: {[LOCALE]: author},
                            category: {[LOCALE]: category},
                        }
                    })
                });

                if(!updateRes.ok){
                    const err = await updateRes.text();
                    throw new Error(`Failed to create post: ${err}`);
                }

                const updated = await updateRes.json();

                const publishRes = await fetch(`https://api.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries/${id}/published`, {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${CMA_TOKEN}`,
                        'Content-Type': 'application/vnd.contentful.management.v1+json',
                        'X-Contentful-Version': String(updated.sys.version)
                    }
                });

                if(!publishRes.ok){
                    const err = await publishRes.text();
                    throw new Error(`Failed Publish post: ${err}`);
                }

                res.status(204).json({success: true});

            }catch(err){
                console.error('Error Editing Blog Post: ' + err);
                res.status(500).json({error: err.message});
            }

        })(req, res);
    }

    if (req.method === 'DELETE') {
        return requireAuth(async (req, res) => {

            const { id } = req.query;
            if(!id) return res.status(400).json({error: 'Id is Required'});

            try{
                const getResponse = await(`http://localhost:3000/api/posts`);
                const posts = await getResponse.json();
                const post = posts.find(p => p.id === id);
                if(!post) return res.status(404).json({error: 'No post found with id '});

                if(post.author !== req.user.email && req.user.role !== 'admin'){
                    return res.status(403).json({error: 'Forbidden'})
                }

                await fetch(`https://api.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries/${id}/published`, {
                    method: 'DELETE', headers: { Authorization: `Bearer ${CMA_TOKEN}` }
                });

                await fetch(`https://api.contentful.com/spaces/${SPACE_ID}/environments/${ENV}/entries/${id}`, {
                    method: 'DELETE', headers: { Authorization: `Bearer ${CMA_TOKEN}` }
                });

                res.status(200).json({success: true});

            }catch(err){
                console.error('Error Deleting post: ' + err);
                res.status(500).json({error: err.message});
            }

        })(req, res);
    }


    // Catch any remaining incoming requests
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    return res.status(405).json({error: 'Method not allowed'});
}