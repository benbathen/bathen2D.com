import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-introduction',
  templateUrl: './introduction.component.html',
  styleUrls: ['./introduction.component.sass']
})
export class IntroductionComponent implements OnInit {
  modalVisible = false;
  imgSrc = "";

  constructor() { }

  ngOnInit(): void {
  }

  inspectImage(event: Event) {

    if (event) {
      const img: HTMLImageElement = event.target as HTMLImageElement;
      this.imgSrc = img.src;
      this.modalVisible = !this.modalVisible;
    }
  }

}
