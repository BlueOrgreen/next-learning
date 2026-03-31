import type { Metadata, ResolvingMetadata } from 'next';
import type { FC } from 'react';

import { isNil } from 'lodash';
import { Calendar } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { MdxRender } from '@/app/_components/mdx/render';
import { cn } from '@/app/_components/shadcn/utils';
// import { queryPostItem } from '@/app/actions/post';
import { formatChineseTime } from '@/libs/time';

import $styles from './page.module.css';
import { fetchApi } from '@/libs/api';

export const generateMetadata = async (
    { params }: { params: Promise<{ item: string }> },
    parent: ResolvingMetadata,
): Promise<Metadata> => {
    const { item } = await params;
    console.log('item===>', item);
    // const post = await queryPostItem(item);
    const result = await fetchApi(async (c) => c.api.posts[':item'].$get({ param: { item } }));
    if (!result.ok) return {};
    const post = await result.json();
    console.log('post===>', post);

    return {
        title: `${post.title} - ${(await parent).title?.absolute}`,
        keywords: post.keywords,
        description: post.description,
    };
};

const PostItemPage: FC<{ params: Promise<{ item: string }> }> = async ({ params }) => {
    const { item } = await params;
     const result = await fetchApi(async (c) => c.api.posts[':item'].$get({ param: { item } }));
    if (!result.ok) {
        if (result.status !== 404) throw new Error((await result.json()).message);
        return notFound();
    }
    const post = await result.json();
    // const post = await queryPostItem(item);
    if (isNil(post)) return notFound();
    return (
        <div className="page-item">
            <div className={cn('page-container', $styles.item)}>
                <div className={$styles.thumb}>
                    <Image
                        src={post.thumb}
                        alt={post.title}
                        fill
                        priority
                        sizes="100%"
                        unoptimized
                    />
                </div>

                <div className={$styles.content}>
                    <header className={$styles.title}>
                        <h1>{post.title}</h1>
                    </header>
                    <div className={$styles.meta}>
                        <span>
                            <Calendar />
                        </span>
                        <time className="ellips">
                            {!isNil(post.updatedAt)
                                ? formatChineseTime(new Date(post.updatedAt))
                                : formatChineseTime(new Date(post.createdAt))}
                        </time>
                    </div>
                    <div className={$styles.body}>
                        <MdxRender source={post.body} />
                    </div>
                </div>
            </div>
        </div>
    );
};
export default PostItemPage;
