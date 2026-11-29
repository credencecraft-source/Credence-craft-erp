import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "10.16.38.124",
  ],
  async redirects() {
    return [
      {
        source: "/admin/settings/ai-control-panel",
        destination: "/platform/ai-control-panel",
        permanent: true,
      },
      {
        source: "/workspace/:workspaceId/organizations/:organizationId/distribution",
        destination: "/workspace/:workspaceId/organizations/:organizationId/advance-booking",
        permanent: true,
      },
      {
        source: "/workspace/:workspaceId/organizations/:organizationId/distribution/:path*",
        destination: "/workspace/:workspaceId/organizations/:organizationId/advance-booking/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/workspace/:workspaceId/organizations/:organizationId/advance-booking",
          destination: "/workspace/:workspaceId/organizations/:organizationId/distribution",
        },
        {
          source: "/workspace/:workspaceId/organizations/:organizationId/advance-booking/:path*",
          destination: "/workspace/:workspaceId/organizations/:organizationId/distribution/:path*",
        },
        {
          source: "/workspace/:workspaceId/organizations/:path*",
          destination: "/workspace/:workspaceId/erp/organizations/:path*",
        },
        {
          source: "/workspace/:workspaceId/configuration/:path*",
          destination: "/workspace/:workspaceId/settings/:path*",
        },
        {
          source: "/workspace/:workspaceId/notifications/:path*",
          destination: "/workspace/:workspaceId/settings/notifications/:path*",
        },
        {
          source: "/workspace/:workspaceId/support-access/:path*",
          destination: "/workspace/:workspaceId/settings/support-access/:path*",
        },
      ],
    };
  },
};

export default nextConfig;
