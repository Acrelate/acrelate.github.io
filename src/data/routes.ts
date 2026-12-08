import { publicProjects, type Project } from './projects';

type Section = 'home' | 'about' | 'work' | 'experiments';
interface Route {
  section: Section;
  path: string;
  project?: Project;
}
const routes: Route[] = [
  { section: 'home', path: '/' },
  { section: 'work', path: '/work/' },
  { section: 'experiments', path: '/experiments/' },
  { section: 'about', path: '/about/' },
];

for (const project of publicProjects()) {
  routes.push({ section: 'work', project, path: `/work/${project.slug}/` });
  if (project.traits.length) routes.push({ section: 'experiments', project, path: `/experiments/${project.slug}/` });
}

export { routes };
