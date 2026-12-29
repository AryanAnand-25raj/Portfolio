'use client';

import { StoryRail } from './story-rail';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

const chapters = [
  ['Foundations','Thinking in steps','I started with loops and functions, then explored pointers in C and object-oriented design in Java.'],
  ['Web design','One page, many screens','I used semantic HTML, Grid and Flexbox to build responsive pages, then added interactions with JavaScript.'],
  ['Full stack','From pages to components','I’m learning how to share state between React components and organise routes with Next.js and TypeScript.'],
  ['Backend','Following a request','I build REST endpoints, check incoming fields and practise storing records in SQL and document databases.'],
  ['Cloud','Running on Linux','I’m exploring Docker on Linux, object storage with S3 and access permissions with AWS IAM.'],
  ['Algorithms & ML','Finding patterns','I practise data structures in Java and JavaScript and use Python to explore datasets and train models.'],
];

export function LearningJourney() {
  return <StoryRail id="journey" title="My learning journey" items={PORTFOLIO_DATA.learningJourney.map((entry,i)=>({
    label:chapters[i]?.[0] ?? entry.title, title:chapters[i]?.[1] ?? entry.title,
    body:chapters[i]?.[2] ?? entry.description, image:'/assets/'+['logic.svg','laundry-preview.png','ev-preview.png','server.svg','aws-preview.png','analysis.svg'][i],caption:entry.status, tags:entry.technologies,
  }))}/>;
}
