'use client';

import { StoryRail } from './story-rail';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

export function AboutSection() {
  const {personal} = PORTFOLIO_DATA;
  return <StoryRail id="about" title="A little about me" items={[
    {label:'My studies', title:'Computer science at Galgotias', body:'I’m Aryan Anand, a B.Tech Computer Science and Engineering student at Galgotias College of Engineering and Technology. I started in 2025 and expect to graduate in 2029.', image:personal.avatarCasual, caption:'Aryan · On campus', tags:['B.Tech CSE','AKTU']},
    {label:'What I build',title:'Behind the button',body:'I like following a click from a browser to an API and back. Building web apps led me from HTML and JavaScript to server routes, validation and databases.',image:'/assets/laundry-preview.png',caption:'Laundry Wallah',tags:['Node.js','MySQL','MongoDB']},
    {label:'What I’m learning',title:'From code to deployment',body:'I’m learning how to package an app with Docker and run it on Linux. On AWS, I’m exploring how permissions control access to stored files.',image:'/assets/server.svg',caption:'Deployment practice',tags:['Linux','Docker','AWS','CI/CD']},
    {label:'Beyond the web',title:'Patterns in data',body:'I practise algorithms in Java and JavaScript. In Python, I use notebooks to clean data, plot patterns and test machine learning models.',image:'/assets/analysis.svg',caption:'Python notebooks',tags:['Pandas','NumPy','Scikit-learn']},
  ]}/>;
}
