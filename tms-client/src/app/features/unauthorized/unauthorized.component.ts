import { Component } from '@angular/core';

@Component({
  selector: 'app-unauthorized',
  template: `
    <section>
      <h2>Access denied</h2>
      <p>You do not have permission to view this page.</p>
    </section>
  `,
})
export class UnauthorizedComponent {}
