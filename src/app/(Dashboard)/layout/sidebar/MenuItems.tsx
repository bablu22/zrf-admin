import { USER_ROLE } from "@/constant/role";
import { DrawerItem, userRole } from "@/types/common";
import {
  AccountTree,
  AutoStories,
  CardMembership,
  CloudSync,
  Collections,
  ContactMail,
  Diversity1,
  Diversity2,
  FormatPaint,
  Info,
  Inventory2,
  Message,
  VideoLibrary,
  VolunteerActivism,
  WifiFind,
} from "@mui/icons-material";
import { IconHandStop, IconInfoCircle } from "@tabler/icons-react";

const drawerItems = (role: userRole): DrawerItem[] => {
  const roleMenus: DrawerItem[] = [];


  switch (role) {
    case USER_ROLE.super_admin:
      roleMenus.push(
        {
          title: "Banner & Welcome ",
          path: `/dashboard/${role}/banner`,
          icon: IconHandStop,
        },
        {
          title: "Recent Activity & News ",
          path: `/dashboard/${role}/recent-activity`,
          icon: VolunteerActivism,
        },
        {
          title: "Our Project",
          path: `/dashboard/${role}/project`,
          icon: AccountTree,
        },
        {
          title: "What We Do",
          path: `/dashboard/${role}/whatwedo`,
          icon: Diversity2,
        },
        {
          title: "Biography Of Ziaur Rahman",
          path: `/dashboard/${role}/introduction`,
          icon: FormatPaint,
        },
        {
          title: "Prgoramm",
          path: `/dashboard/${role}/programm`,
          icon: CloudSync,
        },

        {
          title: "Ebook",
          path: `/dashboard/${role}/ebook`,
          icon: AutoStories,
        },
        {
          title: "Our History ",
          path: `/dashboard/${role}/about`,
          icon: Info,
        },

        {
          title: "Message",
          path: `/dashboard/${role}/message`,
          icon: Message,
        },

        {
          title: "Committee & Volunteer ",
          path: `/dashboard/${role}/committee`,
          icon: Diversity1,
        },
        {
          title: "Video Gallery ",
          path: `/dashboard/${role}/videos`,
          icon: VideoLibrary,
        },
        {
          title: "Overview Counts ",
          path: `/dashboard/${role}/overview-count`,
          icon: WifiFind,
        },
        {
          title: "Gallery",
          path: `/dashboard/${role}/photo-gallery`,
          icon: Collections,
        },
        {
          title: "Donation",
          path: `/dashboard/${role}/donation`,
          icon: VolunteerActivism,
        },
        {
          title: "Registration",
          path: `/dashboard/${role}/registration`,
          icon: VolunteerActivism,
        },
        {
          title: "Membership",
          path: `/dashboard/${role}/membership`,
          icon: CardMembership,
        },
        {
          title: "Contact",
          path: `/dashboard/${role}/contact`,
          icon: ContactMail,
        },
        {
          title: "Subscribe",
          path: `/dashboard/${role}/subscribe`,
          icon: IconInfoCircle,
        },

        {
          title: "Stock Photo ",
          path: `${role}/gallery`,
          icon: Inventory2,
          child: [
            {
              title: "All Photos",
              path: `${role}/gallery/photos`,
            },
            {
              title: "All Folders ",
              path: `${role}/gallery/folders`,
            },
          ],
        }
      );
      break;

    case USER_ROLE.admin:
      roleMenus.push(

        {
          title: "Registration",
          path: `/dashboard/${role}/registration`,
          icon: VolunteerActivism,
        },
      );
      break;

    default:
      break;
  }

  return roleMenus;
};

export default drawerItems;
