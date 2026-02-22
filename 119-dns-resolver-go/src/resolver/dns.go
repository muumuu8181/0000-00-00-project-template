package resolver

import (
	"context"
	"fmt"
	"net"
	"time"

	"github.com/example/119-dns-resolver-go/src/model"
)

// DefaultResolver implements the Resolver interface using net.Resolver.
type DefaultResolver struct {
	resolver *net.Resolver
}

// NewDefaultResolver creates a new instance of DefaultResolver.
func NewDefaultResolver() *DefaultResolver {
	return &DefaultResolver{
		resolver: &net.Resolver{},
	}
}

// Resolve performs DNS resolution for the given domain and record types.
func (r *DefaultResolver) Resolve(ctx context.Context, domain string, types []model.RecordType) (*model.DNSResult, error) {
	start := time.Now()
	result := model.NewDNSResult(domain)

	for _, recordType := range types {
		switch recordType {
		case model.RecordTypeA:
			ips, err := r.resolver.LookupIP(ctx, "ip4", domain)
			if err != nil {
				result.Errors[recordType] = err.Error()
			} else {
				for _, ip := range ips {
					result.Records[recordType] = append(result.Records[recordType], ip.String())
				}
			}

		case model.RecordTypeAAAA:
			ips, err := r.resolver.LookupIP(ctx, "ip6", domain)
			if err != nil {
				result.Errors[recordType] = err.Error()
			} else {
				for _, ip := range ips {
					result.Records[recordType] = append(result.Records[recordType], ip.String())
				}
			}

		case model.RecordTypeMX:
			mxs, err := r.resolver.LookupMX(ctx, domain)
			if err != nil {
				result.Errors[recordType] = err.Error()
			} else {
				for _, mx := range mxs {
					result.Records[recordType] = append(result.Records[recordType], fmt.Sprintf("%d %s", mx.Pref, mx.Host))
				}
			}

		case model.RecordTypeTXT:
			txts, err := r.resolver.LookupTXT(ctx, domain)
			if err != nil {
				result.Errors[recordType] = err.Error()
			} else {
				result.Records[recordType] = append(result.Records[recordType], txts...)
			}

		case model.RecordTypeCNAME:
			cname, err := r.resolver.LookupCNAME(ctx, domain)
			if err != nil {
				result.Errors[recordType] = err.Error()
			} else {
				result.Records[recordType] = append(result.Records[recordType], cname)
			}

		case model.RecordTypeNS:
			nss, err := r.resolver.LookupNS(ctx, domain)
			if err != nil {
				result.Errors[recordType] = err.Error()
			} else {
				for _, ns := range nss {
					result.Records[recordType] = append(result.Records[recordType], ns.Host)
				}
			}

		default:
			result.Errors[recordType] = fmt.Sprintf("unsupported record type: %s", recordType)
		}
	}

	result.Duration = time.Since(start)
	return result, nil
}
