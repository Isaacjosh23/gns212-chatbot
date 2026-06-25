import { type IconProps, Icons } from "./_types";
import EyeOpenIcon from "./eye-open";
import EyeCloseIcon from "./eye-close";
import GoogleIcon from "./google";
import MenuIcon from "./menu";
import CheckedIcon from "./checked";
import CopyIcon from "./copy";
import CloseIcon from "./close";
import MenuDotsIcon from "./menu-dots";

interface Props extends IconProps {
  type: Icons;
}

export function Icon({ type, className }: Props) {
  const props = { className };

  switch (type) {
    case Icons.Checked:
      return <CheckedIcon {...props} />;

    case Icons.Close:
      return <CloseIcon {...props} />;

    case Icons.Copy:
      return <CopyIcon {...props} />;

    case Icons.EyeClose:
      return <EyeCloseIcon {...props} />;

    case Icons.EyeOpen:
      return <EyeOpenIcon {...props} />;

    case Icons.Google:
      return <GoogleIcon {...props} />;

    case Icons.Menu:
      return <MenuIcon {...props} />;

    case Icons.MenuDots:
      return <MenuDotsIcon {...props} />;

    default:
      return null;
  }
}
