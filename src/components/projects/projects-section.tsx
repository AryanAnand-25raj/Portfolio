'use client';

import {StoryRail} from '../sections/story-rail';
import {PORTFOLIO_DATA} from '@/data/portfolio-data';

const covers:Record<string,string>={
  'awssbggcet-website':'aws-preview.png','top-ev-car-repository':'ev-preview.png',
  'laundry-wallah':'laundry-preview.png','bella-vista':'bellavista.jpg',
  'sar-command-dashboard':'rescue.svg','ml-eda':'analysis.svg','core-dsa':'logic.svg',
};
const labels:Record<string,string>={'sar-command-dashboard':'Search & rescue','awssbggcet-website':'AWS Student Club','top-ev-car-repository':'Electric cars','laundry-wallah':'Laundry Wallah','bella-vista':'Bella Vista','ml-eda':'Machine learning','core-dsa':'Algorithms'};

export function ProjectsSection(){
  return <StoryRail id="projects" title="Inside my projects" items={PORTFOLIO_DATA.projects.map(p=>({
    label:labels[p.id] || p.title,title:p.title,body:p.description,tags:p.tags,
    caption:p.category,image:'/assets/'+covers[p.id],demo:p.demoUrl,github:p.githubUrl,details:p,
  }))}/>;
}
