import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectBriefSpec {
  label: string;
  value: string;
}

export interface PortfolioProject {
  id: string;
  index: string;
  client: string;
  sector: string;
  brief: ProjectBriefSpec[];
  logoSrc: string;
  logoAlt: string;
  description: string;
  curatedCount?: number;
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
  readonly expandedProjects = signal<ReadonlySet<string>>(new Set());

  readonly modalVisible = signal<boolean>(false);
  readonly activeProject = signal<PortfolioProject | null>(null);
  readonly activeImageIndex = signal<number>(0);

  readonly projects: PortfolioProject[] = [
    {
      id: 'halliburton',
      index: '01',
      client: 'Halliburton',
      sector: '3D Spatial Telemetry',
      brief: [
        { label: 'Engagement', value: 'Capgemini Contract' },
        { label: 'Core Stack', value: 'Angular 16 · RxJS · NgRx' },
        { label: '3D Engine', value: 'Three.js · WebGL · GLSL · Maya' },
        { label: 'Quality', value: 'Jasmine / Karma · Azure · Java REST' }
      ],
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
      index: '02',
      client: 'Google',
      sector: 'Data Center Infrastructure',
      brief: [
        { label: 'Engagement', value: 'InfoObjects · Sunnyvale, CA' },
        { label: 'Team', value: 'Power Topology Engineering' },
        { label: 'Core Stack', value: 'Angular 10 · Three.js · RxJS · TypeScript' },
        { label: 'Verification', value: '90% Jasmine / Karma Test Coverage' }
      ],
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
      index: '03',
      client: 'ITS Logistics',
      sector: 'Enterprise Supply Chain',
      brief: [
        { label: 'Engagement', value: 'Nexient Contract' },
        { label: 'Core Stack', value: 'Angular 12 · TypeScript · NgRx' },
        { label: 'Architecture', value: 'Reusable Modules · Reactive Services' },
        { label: 'Scope', value: 'Operations, Dispatch & Analytics UI' }
      ],
      logoSrc: 'assets/images/ITS/its-logistics-icon.png',
      logoAlt: 'ITS Logistics logo',
      description:
        'Front-end developer at Nexient delivering enterprise Angular applications for logistics and supply-chain operations. Built reusable Angular 12 components, NgRx state architecture, services, and unit tests in close collaboration with back-end engineering teams.',
      curatedCount: 4,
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
      index: '04',
      client: 'Uline',
      sector: 'Design-System Commerce',
      brief: [
        { label: 'Engagement', value: 'Nexient Contract' },
        { label: 'Core Stack', value: 'Angular 12 · TypeScript · NgRx' },
        { label: 'Design Ops', value: 'Figma Specifications to Production UI' },
        { label: 'Focus', value: 'High-Throughput Catalog & Fulfillment' }
      ],
      logoSrc: 'assets/images/Uline/uline_icon.png',
      logoAlt: 'Uline logo',
      description:
        'Enterprise front-end engagement through Nexient translating Figma specifications into accessible, high-throughput Angular 12 interfaces with NgRx state management and comprehensive unit testing.',
      curatedCount: 4,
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

  isProjectExpanded(projectId: string): boolean {
    return this.expandedProjects().has(projectId);
  }

  toggleProjectExpanded(projectId: string): void {
    this.expandedProjects.update((current) => {
      const next = new Set(current);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      return next;
    });
  }

  visibleImages(project: PortfolioProject): ProjectImage[] {
    if (!project.curatedCount || this.isProjectExpanded(project.id)) {
      return project.images;
    }
    return project.images.slice(0, project.curatedCount);
  }

  hasHiddenPlates(project: PortfolioProject): boolean {
    return Boolean(project.curatedCount && project.images.length > project.curatedCount);
  }

  formatFigure(index: number): string {
    const num = index + 1;
    return num < 10 ? `Fig. 0${num}` : `Fig. ${num}`;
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

  selectModalImage(index: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.activeImageIndex.set(index);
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
