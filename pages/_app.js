import "@/styles/index.css";
import {PostProvider} from "@/components/PostContext.js";
import {CategoryProvider} from "@/components/CategoryContext.js";
import Layout from "@/components/Layout.js";
import {AuthProvider} from "@/components/AuthContext";

//Wrap pages with Post Context / Post Provider
export default function App({Component, pageProps}) {
    return (
        <PostProvider>
            <CategoryProvider>
                <AuthProvider>
                    <Layout>
                        <Component {...pageProps} />
                    </Layout>
                </AuthProvider>
            </CategoryProvider>
        </PostProvider>
    )
}
