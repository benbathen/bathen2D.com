import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
}

export interface PortfolioProject {
  id: string;
  index: string;
  client: string;
  roleMeta: string[];
  logoSrc: string;
  logoAlt: string;
  description: string;
  images: ProjectImage[];
}

@Component({
  selector: 'app-introduction',
  imports: [RouterLink],
  templateUrl: './introduction.component.html',
  styleUrl: './introduction.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'handleKeydown($event)'
  }
})
export class IntroductionComponent {
  readonly activeFilter = signal<string>('all');
  readonly failedImages = signal<ReadonlySet<string>>(new Set());

  readonly modalVisible = signal<boolean>(false);
  readonly activeProject = signal<PortfolioProject | null>(null);
  readonly activeImageIndex = signal<number>(0);

  readonly highlights = [
    {
      index: '01',
      title: 'Google',
      detail: 'Power Topology & Pixel internal engineering tools'
    },
    {
      index: '02',
      title: 'Halliburton',
      detail: 'Interactive 3D WebGL oil pipeline visualization'
    },
    {
      index: '03',
      title: 'Angular & NgRx',
      detail: 'Enterprise architecture & legacy AngularJS migrations'
    },
    {
      index: '04',
      title: 'Three.js & GLSL',
      detail: 'Custom shaders, Maya pipelines & spatial interfaces'
    }
  ];

  readonly projects: PortfolioProject[] = [
    {
      id: 'halliburton',
      index: '01.',
      client: 'Halliburton',
      roleMeta: ['Capgemini Contract', 'Angular 16', 'Three.js / WebGL', 'GLSL & Maya', 'NgRx'],
      logoSrc: 'assets/images/Halliburton/halliburton.webp',
      logoAlt: 'Halliburton logo',
      description:
        'Front-end developer at Capgemini working on a contract for Halliburton. We created a web-based 3D visualization of Halliburton\'s oil pipeline to help pipeline engineers analyze telemetry more efficiently. Built as an Angular component using Angular 16, RxJS, Three.js/WebGL, custom GLSL shaders, and Maya, with NgRx state management, Jasmine/Karma unit tests, Azure, and contributions to Java REST services.',
      images: [
        {
          src: 'assets/images/Halliburton/Pipeline_01.png',
          alt: 'Halliburton 3D oil pipeline WebGL visualization overview',
          caption: '3D WebGL pipeline spatial inspection view'
        },
        {
          src: 'assets/images/Halliburton/pipeline_02.png',
          alt: 'Halliburton pipeline cross-section and telemetry view',
          caption: 'Custom GLSL shader inspection and telemetry overlay'
        },
        {
          src: 'assets/images/Halliburton/pipeline_03.png',
          alt: 'Halliburton pipeline detailed engineering interface',
          caption: 'Interactive Angular component controls and 3D viewport'
        }
      ]
    },
    {
      id: 'google',
      index: '02.',
      client: 'Google',
      roleMeta: ['InfoObjects Contract', 'Sunnyvale, CA', 'Angular 10', 'Three.js', 'RxJS', '90% Test Coverage'],
      logoSrc: 'assets/images/Google/Google_2015_logo.svg.webp',
      logoAlt: 'Google logo',
      description:
        'Contractor via InfoObjects on-site at Google in Sunnyvale, CA, partnering with Google\'s Power Topology team to build an Angular and Three.js interface. The application helps manage electricity distribution across Google data centers and configure individual racks for peak efficiency. Delivered interactive Three.js visualizations and RxJS-driven UI in TypeScript with 90% Jasmine/Karma test coverage.',
      images: [
        {
          src: 'assets/images/Google/Screen Shot 2021-07-28 at 4.55.51 PM.png',
          alt: 'Google Power Topology 3D rack visualization interface',
          caption: 'Data center power topology rack layout'
        },
        {
          src: 'assets/images/Google/Screen Shot 2021-07-28 at 4.55.55 PM.png',
          alt: 'Google Power Topology electrical distribution view',
          caption: 'Power distribution configuration workspace'
        },
        {
          src: 'assets/images/Google/Screen Shot 2021-07-28 at 4.56.11 PM.png',
          alt: 'Google Power Topology efficiency analysis panel',
          caption: 'Interactive efficiency diagnostics and rack states'
        },
        {
          src: 'assets/images/Google/Screen Shot 2021-07-28 at 4.56.56 PM.png',
          alt: 'Google Power Topology system overview',
          caption: 'Three.js visualization with Angular inspector panel'
        }
      ]
    },
    {
      id: 'its',
      index: '03.',
      client: 'ITS Logistics',
      roleMeta: ['Nexient Contract', 'Angular 12', 'NgRx', 'Enterprise Logistics'],
      logoSrc: 'assets/images/ITS/its-logistics-icon.png',
      logoAlt: 'ITS Logistics logo',
      description:
        'Front-end developer at Nexient delivering enterprise Angular applications for logistics and supply-chain operations. Built reusable Angular 12 components, NgRx state architecture, services, and unit tests in close collaboration with back-end engineering teams.',
      images: [
        { src: 'assets/images/ITS/ITS_page_01.png', alt: 'ITS Logistics application screen 1', caption: 'Operations dashboard overview' },
        { src: 'assets/images/ITS/ITS_page_02.png', alt: 'ITS Logistics application screen 2', caption: 'Shipment scheduling workflow' },
        { src: 'assets/images/ITS/ITS_page_03.png', alt: 'ITS Logistics application screen 3', caption: 'Carrier management view' },
        { src: 'assets/images/ITS/ITS_page_04.png', alt: 'ITS Logistics application screen 4', caption: 'Order tracking details' },
        { src: 'assets/images/ITS/ITS_page_06.png', alt: 'ITS Logistics application screen 5', caption: 'Freight routing controls' },
        { src: 'assets/images/ITS/ITS_page_07.png', alt: 'ITS Logistics application screen 6', caption: 'Dispatch table and filtering' },
        { src: 'assets/images/ITS/ITS_page_08.png', alt: 'ITS Logistics application screen 7', caption: 'Warehouse allocation summary' },
        { src: 'assets/images/ITS/ITS_page_09.png', alt: 'ITS Logistics application screen 8', caption: 'Account configuration module' },
        { src: 'assets/images/ITS/ITS_page_10.png', alt: 'ITS Logistics application screen 9', caption: 'Reporting and analytics view' }
      ]
    },
    {
      id: 'uline',
      index: '04.',
      client: 'Uline',
      roleMeta: ['Nexient Contract', 'Angular 12', 'NgRx', 'Figma Design System'],
      logoSrc: 'assets/images/Uline/uline_icon.png',
      logoAlt: 'Uline logo',
      description:
        'Enterprise front-end engagement through Nexient translating Figma specifications into accessible, high-throughput Angular 12 interfaces with NgRx state management and comprehensive unit testing.',
      images: [
        { src: 'assets/images/Uline/Uline_Figma_Example.png', alt: 'Uline Figma specification and component design', caption: 'Figma design specification to Angular implementation' },
        { src: 'assets/images/Uline/Uline_page_01.png', alt: 'Uline web application screen 1', caption: 'Catalog and order interface' },
        { src: 'assets/images/Uline/Uline_page_02.png', alt: 'Uline web application screen 2', caption: 'Item detail and specification panel' },
        { src: 'assets/images/Uline/Uline_page_03.png', alt: 'Uline web application screen 3', caption: 'Fulfillment workflow view' },
        { src: 'assets/images/Uline/Uline_page_04.png', alt: 'Uline web application screen 4', caption: 'Account and inventory management' }
      ]
    }
  ];

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'all') {
      return this.projects;
    }
    return this.projects.filter((project) => project.id === filter);
  });

  readonly currentModalImage = computed<ProjectImage | null>(() => {
    const project = this.activeProject();
    if (!project) {
      return null;
    }
    return project.images[this.activeImageIndex()] ?? null;
  });

  setFilter(filterId: string): void {
    this.activeFilter.set(filterId);
  }

  scrollToWork(): void {
    const el = document.getElementById('selected-work');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  openModal(project: PortfolioProject, index: number): void {
    this.activeProject.set(project);
    this.activeImageIndex.set(index);
    this.modalVisible.set(true);
  }

  closeModal(): void {
    this.modalVisible.set(false);
    this.activeProject.set(null);
    this.activeImageIndex.set(0);
  }

  stepImage(delta: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    const project = this.activeProject();
    if (!project) {
      return;
    }
    const total = project.images.length;
    this.activeImageIndex.update((idx) => (idx + delta + total) % total);
  }

  onImageError(src: string): void {
    this.failedImages.update((current) => {
      const next = new Set(current);
      next.add(src);
      return next;
    });
  }

  hasImageFailed(src: string): boolean {
    return this.failedImages().has(src);
  }

  handleKeydown(event: KeyboardEvent): void {
    if (!this.modalVisible()) {
      return;
    }
    if (event.key === 'Escape') {
      this.closeModal();
    } else if (event.key === 'ArrowRight') {
      this.stepImage(1);
    } else if (event.key === 'ArrowLeft') {
      this.stepImage(-1);
    }
  }
}
