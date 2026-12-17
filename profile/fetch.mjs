import fs from 'node:fs';
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('GITHUB_TOKEN is not set; skipping GitHub data fetch.');process.exit(0)}
const q=`query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions}} repositories(first:100,ownerAffiliations:OWNER, orderBy:{field:STARGAZERS,direction:DESC}){totalCount nodes{stargazerCount primaryLanguage{name}}} followers{totalCount} pullRequests(first:1){totalCount} issues{totalCount}}}`;
const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:{login:'adithvirusa97'}})});
if(!response.ok) throw new Error(`GitHub API ${response.status}`);
const {data,errors}=await response.json(); if(errors) throw new Error(errors.map(e=>e.message).join('; '));
const u=data.user, repos=u.repositories.nodes, langs={};for(const r of repos){const n=r.primaryLanguage?.name;if(n)langs[n]=(langs[n]??0)+1}
const result={contributions:u.contributionsCollection.contributionCalendar.totalContributions,pullRequests:u.pullRequests.totalCount,issues:u.issues.totalCount,stars:repos.reduce((n,r)=>n+r.stargazerCount,0),repos:u.repositories.totalCount,followers:u.followers.totalCount,languages:langs};
fs.mkdirSync('profile/data',{recursive:true});fs.writeFileSync('profile/data/github.json',JSON.stringify(result,null,2)+'\n');
