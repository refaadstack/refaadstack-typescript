import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/utils';

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function CollectionCard({
  title,
  description,
  url,
  image,
  categoryLabel,
  className,
}: {
  title: string;
  description?: string;
  url: string;
  image?: string | null;
  categoryLabel: string;
  className?: string;
}) {
  const domain = getDomain(url);

  return (
    <a
      href={url}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={cn(
        'group flex h-full items-start gap-5 border border-border bg-card p-6 transition duration-300 hover:border-primary/50 hover:shadow-[0.5rem_0.5rem_0_0_var(--primary)]',
        className
      )}
    >
      {image ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          className="aspect-square size-14 shrink-0 rounded-md border border-border object-cover"
        />
      ) : (
        <span className="grid aspect-square size-14 shrink-0 place-items-center rounded-md border border-border bg-primary/10 font-heading text-xl font-bold text-primary">
          {title.charAt(0).toUpperCase()}
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-primary-strong">
          {categoryLabel}
        </p>
        <h3 className="mt-2 break-words font-heading text-xl font-bold tracking-[-0.03em] text-foreground">
          {title}
        </h3>
        {description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground transition group-hover:text-primary-strong">
          {domain}
          <ArrowUpRight
            className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            weight="bold"
          />
        </span>
      </div>
    </a>
  );
}