import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { FormsComponent } from './forms/forms.component';
import { InputsComponent } from './inputs/inputs.component';
import { OverlaysComponent } from './overlays/overlays.component';
import { ListsComponent } from './lists/lists.component';
import { ContentComponent } from './content/content.component';
import { NavigationComponent } from './navigation/navigation.component';
import { PickersComponent } from './pickers/pickers.component';
import { DisplayComponent } from './display/display.component';
import { SplitComponent } from './split/split.component';
import { RowsComponent } from './rows/rows.component';
import { TabPageComponent, TabsComponent } from './tabs/tabs.component';
import { NavComponent } from './nav/nav.component';
import { MoreComponent } from './more/more.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'forms', component: FormsComponent },
  { path: 'inputs', component: InputsComponent },
  { path: 'overlays', component: OverlaysComponent },
  { path: 'lists', component: ListsComponent },
  { path: 'content', component: ContentComponent },
  { path: 'navigation', component: NavigationComponent },
  { path: 'pickers', component: PickersComponent },
  { path: 'display', component: DisplayComponent },
  { path: 'split', component: SplitComponent },
  { path: 'rows', component: RowsComponent },
  { path: 'nav', component: NavComponent },
  { path: 'more', component: MoreComponent },
  {
    path: 'tabs',
    component: TabsComponent,
    children: [
      { path: '', redirectTo: 'feed', pathMatch: 'full' },
      { path: 'feed', component: TabPageComponent, data: { title: 'Feed' } },
      { path: 'saved', component: TabPageComponent, data: { title: 'Saved' } },
    ],
  },
];
