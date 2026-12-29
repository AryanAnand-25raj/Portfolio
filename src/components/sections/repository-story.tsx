'use client';

import {useState} from 'react';
import {PORTFOLIO_DATA} from '@/data/portfolio-data';
import {GitHubActivityFeed} from '@/components/projects/github-activity-feed';

const sample=PORTFOLIO_DATA.projects.find(p=>p.id==='laundry-wallah')!;
const name=sample.githubUrl!.split('/').pop();

export function RepositoryStory(){
  const [offline,setOffline]=useState(true);
  const [step,setStep]=useState(0);
  const stages=[
    ['Open the feed','The browser asks this portfolio for my public repositories.','GET /api/github/repos'],
    ['Check GitHub','The server requests up to 30 of my most recently updated repositories.',offline?'GitHub → unavailable':'GitHub → 200 OK'],
    [offline?'Read a snapshot':'Filter results',offline?'The route picks saved projects that have a GitHub link.':'The route checks ownership and excludes forks and private repositories.',offline?'Read local portfolio data':'Check public repository links'],
    ['Send the response','The API tells the interface where the results came from.',JSON.stringify({source:offline?'snapshot':'live',repos:[{name}]},null,2)],
    ['Display the project','The feed shows up to three repositories at a time. Refresh to see the next group.',name],
  ];
  return <section id="backend" className="mx-auto scroll-mt-20">
    <p className="eyebrow">Backend walkthrough · Simulation</p>
    <h2>What if GitHub <em>is unavailable?</em></h2>
    <div className="lab">
      <div>{stages.map(([label],i)=><button key={i} aria-pressed={step===i} onClick={()=>setStep(i)}>0{i+1}　{label}</button>)}</div>
      <div>
        <div className="scenario">{['Available','Unavailable'].map((label,i)=><button key={label} aria-pressed={offline===!!i} onClick={()=>setOffline(!!i)}>{label}</button>)}</div>
        <div aria-live="polite" key={step+String(offline)} className="lab-result">
          <pre>{stages[step][2]}</pre><p>{stages[step][1]}</p>
        </div>
        <div className="flex flex-wrap justify-between gap-3 items-center">
          <a href={sample.githubUrl}>GitHub repository ↗</a>
          <button className="action" onClick={()=>setStep((step+1)%stages.length)}>{step===4?'Restart':'Next step →'}</button>
        </div>
      </div>
    </div>
    <GitHubActivityFeed/>
  </section>;
}
