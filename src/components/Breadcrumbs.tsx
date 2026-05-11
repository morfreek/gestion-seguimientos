'use client';

import Link from 'next/link';
import { Breadcrumb } from 'react-bootstrap';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  return (
    <Breadcrumb className={`mb-2 ${className}`}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isActive = item.active !== undefined ? item.active : isLast;

        if (isActive || !item.href) {
          return (
            <Breadcrumb.Item key={index} active>
              {item.label}
            </Breadcrumb.Item>
          );
        }

        return (
          <Breadcrumb.Item key={index} linkAs={Link} href={item.href}>
            {item.label}
          </Breadcrumb.Item>
        );
      })}
    </Breadcrumb>
  );
}
