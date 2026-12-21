"use client";

import * as React from "react";
import {
  Accordion,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  FormField,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Tabs,
  Textarea,
} from "@/components/ui";

export function DesignSystemShowcase() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [page, setPage] = React.useState(1);

  return (
    <div className="space-y-16">
      <div className="space-y-4">
        <h3 className="text-2xl font-medium">Buttons & Badges</h3>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary">Primary Wine</Button>
          <Button variant="secondary">Secondary Outline</Button>
          <Button variant="gold">Gold Accent</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="wine">Royal Wine</Badge>
          <Badge variant="gold">Antique Gold</Badge>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-2xl font-medium">Breadcrumbs & Pagination</h3>
        <Breadcrumbs
          ariaLabel="Breadcrumb"
          items={[
            { label: "Home", href: "/" },
            { label: "Our Services", href: "/services" },
            { label: "Design System" },
          ]}
        />
        <Pagination
          currentPage={page}
          totalPages={4}
          onPageChange={setPage}
          previousLabel="Previous"
          nextLabel="Next"
          className="justify-start"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card
          eyebrow="Category"
          title="Editorial Service Card"
          description="Photography-driven card surface with Warm Ivory Soft background and crisp border."
          footer={<Button variant="secondary">Learn More</Button>}
        />
        <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-3 rounded-sm border p-6">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="mt-4 h-11 w-36" />
        </div>
      </div>

      <div className="max-w-xl space-y-5">
        <h3 className="text-2xl font-medium">Form Primitives</h3>
        <FormField
          id="ds-name"
          label="Full Name"
          hint="Enter your preferred name."
          required
        >
          {(props) => <Input {...props} placeholder="Abebe Bikila" />}
        </FormField>

        <FormField
          id="ds-email"
          label="Email"
          error="Please enter a valid email address."
          required
        >
          {(props) => (
            <Input {...props} type="email" defaultValue="invalid-email" />
          )}
        </FormField>

        <FormField id="ds-type" label="Celebration Type">
          {(props) => (
            <Select {...props} defaultValue="wedding">
              <option value="wedding">Orthodox Wedding</option>
              <option value="christening">Christening</option>
            </Select>
          )}
        </FormField>

        <FormField id="ds-notes" label="Notes">
          {(props) => (
            <Textarea
              {...props}
              placeholder="Share your celebration details..."
            />
          )}
        </FormField>

        <Checkbox label="I agree to be contacted regarding this inquiry." />
      </div>

      <div className="space-y-4">
        <h3 className="text-2xl font-medium">Tabs, Accordion & Modal</h3>
        <Tabs
          ariaLabel="Sample tabs"
          items={[
            {
              id: "overview",
              label: "Overview",
              content: (
                <p className="text-dark-espresso-muted text-sm">
                  Keyboard-navigable tab panel using Left/Right arrows.
                </p>
              ),
            },
            {
              id: "details",
              label: "Details",
              content: (
                <p className="text-dark-espresso-muted text-sm">
                  Second tab panel content.
                </p>
              ),
            },
          ]}
        />

        <Accordion
          items={[
            {
              id: "q1",
              question: "How far in advance should we inquire?",
              answer:
                "We recommend reaching out as soon as your celebration dates are under consideration.",
            },
            {
              id: "q2",
              question:
                "Do you support diaspora families planning in Ethiopia?",
              answer:
                "Yes, we coordinate both local and international planning consultations.",
            },
          ]}
        />

        <div>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            Open Sample Modal
          </Button>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Sample Modal"
            closeLabel="Close"
          >
            <p className="text-dark-espresso-muted text-sm">
              Press Escape or click outside to close this accessible dialog.
            </p>
          </Modal>
        </div>
      </div>
    </div>
  );
}
