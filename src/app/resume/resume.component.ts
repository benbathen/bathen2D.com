import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-resume',
  imports: [RouterLink],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResumeComponent {
  printResume(): void {
    window.print();
  }
}
