import { __decorate } from "tslib";
import { Component, input, output } from '@angular/core';
let SnackBarComponent = class SnackBarComponent {
    message = input.required();
    kind = input.required();
    dismissed = output();
};
SnackBarComponent = __decorate([
    Component({
        selector: 'app-snack-bar',
        templateUrl: './snack-bar.html',
        styleUrl: './snack-bar.css',
    })
], SnackBarComponent);
export { SnackBarComponent };
