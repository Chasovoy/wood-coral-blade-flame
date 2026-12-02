import { createFileRoute } from "@tanstack/react-router";
import { VereskApp } from "@/components/veresk/app";

export const Route = createFileRoute("/")({ component: VereskApp });
