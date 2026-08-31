import { WebsiteScanContext } from '../../models/scanner/WebsiteScanContext';
import { CmsDetector } from './CmsDetector';
import { FrontendDetector } from './FrontendDetector';
import { BackendDetector } from './BackendDetector';
import { AnalyticsDetector } from './AnalyticsDetector';
import { HostingDetector } from './HostingDetector';
import { CDNDetector } from './CDNDetector';
import { SecurityDetector } from './SecurityDetector';
import { PaymentDetector } from './PaymentDetector';
import { ChatDetector } from './ChatDetector';
import { CookieDetector } from './CookieDetector';
import { FontDetector } from './FontDetector';

export class TechnologyScannerEngine {
  private cms = new CmsDetector();
  private frontend = new FrontendDetector();
  private backend = new BackendDetector();
  private analytics = new AnalyticsDetector();
  private hosting = new HostingDetector();
  private cdn = new CDNDetector();
  private security = new SecurityDetector();
  private payment = new PaymentDetector();
  private chat = new ChatDetector();
  private cookie = new CookieDetector();
  private font = new FontDetector();

  public detect(context: WebsiteScanContext): void {
    const tech = [
      ...this.cms.detect(context),
      ...this.frontend.detect(context),
      ...this.backend.detect(context),
      ...this.analytics.detect(context),
      ...this.hosting.detect(context),
      ...this.cdn.detect(context),
      ...this.security.detect(context),
      ...this.payment.detect(context),
      ...this.chat.detect(context),
      ...this.cookie.detect(context),
      ...this.font.detect(context)
    ];

    context.technologies = tech;
  }
}
