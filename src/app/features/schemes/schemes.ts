import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language.service';
import { SchemeService } from '../../core/services/scheme.service';
import { ApplicationTrackerService } from '../../core/services/application-tracker.service';

@Component({
  selector: 'app-schemes',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './schemes.html',
  styleUrl: './schemes.scss',
})
export class Schemes {
  protected readonly lang = inject(LanguageService);
  protected readonly tracker = inject(ApplicationTrackerService);
  private readonly schemeService = inject(SchemeService);

  protected readonly searchQuery = signal('');
  protected readonly selectedLevel = signal<'all' | 'Central' | 'State'>('all');
  protected readonly expandedSchemeId = signal<string | null>(null);

  protected readonly filteredSchemes = computed(() => {
    let schemes = this.schemeService.getAllSchemes();
    const level = this.selectedLevel();
    const query = this.searchQuery().toLowerCase().trim();

    if (level !== 'all') {
      schemes = schemes.filter(s => s.level === level);
    }
    if (query) {
      schemes = schemes.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.nameHi.includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.tags.some(t => t.includes(query))
      );
    }
    return schemes;
  });

  setFilter(level: 'all' | 'Central' | 'State'): void {
    this.selectedLevel.set(level);
  }

  onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  toggleExpand(id: string): void {
    this.expandedSchemeId.update(current => current === id ? null : id);
  }

  isExpanded(id: string): boolean {
    return this.expandedSchemeId() === id;
  }
}
